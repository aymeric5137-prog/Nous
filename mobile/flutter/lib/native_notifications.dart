part of 'main.dart';

const pushLabels={'messages':'Messages','surprises':'Petites attentions','planning':'Planning et anniversaires','tasks':'Tâches et demandes de relais','shopping':'Courses','stock':'Réserves et péremptions'};

extension NativeNotifications on _MindDaysState {
 Future<void> startPush()async{
   if(!const bool.fromEnvironment('NATIVE_PUSH_CONFIGURED')||profile==null)return;
   final current=profile;
   try{
     if(Firebase.apps.isEmpty)await Firebase.initializeApp();
     final config=await api.get('/api/push/native/config');
     if(!mounted||!identical(profile,current))return;
     change(()=>pushConfigured=config['configured']==true);
     if(!pushConfigured)return;
     await pushTokenSub?.cancel();await pushMessageSub?.cancel();await pushOpenedSub?.cancel();
     final messaging=FirebaseMessaging.instance;
     pushTokenSub=messaging.onTokenRefresh.listen((token)async{
       if(profile==null||!pushActive)return;
       try{await api.post('/api/push/native/subscribe',{'token':token,'prefs':pushPrefs.toList()});if(pushToken!=null&&pushToken!=token)await api.post('/api/push/native/off',{'token':pushToken});pushToken=token;}catch(_){if(mounted)change(()=>pushError='Impossible de renouveler les notifications.');}
     });
     pushMessageSub=FirebaseMessaging.onMessage.listen((msg){
       if(!mounted||profile==null||!pushActive)return;
       notice(msg.notification?.body??'Nouvelle notification Mind & Days.');
       refresh();
     });
     pushOpenedSub=FirebaseMessaging.onMessageOpenedApp.listen(openPush);
     final selected=await prefs.getString('native-push-$uid');
     if(!mounted||!identical(profile,current))return;
     if(selected!=null){final values=jsonDecode(selected);if(values is List)pushPrefs=values.whereType<String>().where(pushLabels.containsKey).toSet();await activatePush(prompt:false);}
     final initial=await messaging.getInitialMessage();
     if(initial!=null&&mounted&&identical(profile,current))openPush(initial);
   }catch(_){if(mounted&&identical(profile,current))change(()=>pushError='Configuration des notifications indisponible.');}
 }
 void openPush(RemoteMessage msg){
   if(!mounted||profile==null)return;
   switch(msg.data['route']){
     case 'message':nav(3);break;
     case 'need':nav(0);go('relay');break;
     case 'event':nav(1);go('agenda');break;
     case 'birthdays':nav(1);go('birthdays');break;
     case 'task':nav(1);go('tasks');break;
     case 'shopping':nav(1);go('shopping');break;
     case 'stock':nav(1);go('stock');break;
     default:nav(0);
   }
   refresh();
 }
 Future<void> activatePush({bool prompt=true})async{
   if(!pushConfigured||pushBusy||profile==null)return;
   final current=profile;
   change((){pushBusy=true;pushError=null;});
   try{
     final messaging=FirebaseMessaging.instance;
     final permission=prompt?await messaging.requestPermission():await messaging.getNotificationSettings();
     if(permission.authorizationStatus!=AuthorizationStatus.authorized&&permission.authorizationStatus!=AuthorizationStatus.provisional){if(mounted&&identical(profile,current))change((){pushActive=false;pushError='Autorise les notifications dans les réglages du téléphone.';});return;}
     await messaging.setAutoInitEnabled(true);
     final token=await messaging.getToken();
     if(token==null)throw Exception('Appareil non enregistré.');
     if(!mounted||!identical(profile,current))return;
     await api.post('/api/push/native/subscribe',{'token':token,'prefs':pushPrefs.toList()});
     await prefs.setString('native-push-$uid',jsonEncode(pushPrefs.toList()));
     if(mounted&&identical(profile,current))change((){pushToken=token;pushActive=true;});
   }catch(e){if(mounted&&identical(profile,current))change(()=>pushError=err(e));}
   finally{if(mounted&&identical(profile,current))change(()=>pushBusy=false);}
 }
 Future<void> disablePush()async{
   if(pushBusy||profile==null)return;final current=profile;
   change(()=>pushBusy=true);
   try{
     if(pushToken!=null)await api.post('/api/push/native/off',{'token':pushToken});
     if(Firebase.apps.isNotEmpty){await FirebaseMessaging.instance.setAutoInitEnabled(false);await FirebaseMessaging.instance.deleteToken();}
     await prefs.remove('native-push-$uid');
     if(mounted&&identical(profile,current))change((){pushToken=null;pushActive=false;pushError=null;});
   }catch(e){if(mounted&&identical(profile,current))change(()=>pushError=err(e));}
   finally{if(mounted&&identical(profile,current))change(()=>pushBusy=false);}
 }
 Future<void> stopPushForLogout()async{
   await pushTokenSub?.cancel();await pushMessageSub?.cancel();await pushOpenedSub?.cancel();
   if(Firebase.apps.isNotEmpty){try{await FirebaseMessaging.instance.setAutoInitEnabled(false);await FirebaseMessaging.instance.deleteToken();}catch(_){}}
   pushToken=null;pushActive=false;pushConfigured=false;pushError=null;pushPrefs=pushLabels.keys.toSet();
 }
 Future<void> testPush()async{
   if(!pushActive||pushBusy||pushToken==null)return;
   change(()=>pushBusy=true);
   try{await api.post('/api/push/native/test',{'token':pushToken});notice('Notification de test envoyée au service.');}
   catch(e){if(mounted)change(()=>pushError=err(e));}finally{if(mounted)change(()=>pushBusy=false);}
 }
 Widget pushPage()=>Column(crossAxisAlignment:CrossAxisAlignment.stretch,children:[
   headline('Notifications'),
   Paper(a,title:'Sur ce téléphone',child:Column(crossAxisAlignment:CrossAxisAlignment.stretch,children:[
     if(!pushConfigured)const Text('Les notifications en arrière-plan nécessitent encore la configuration Firebase du projet et son activation sur le serveur. Elles ne sont pas disponibles dans ce build.')
     else ...[
       SwitchListTile(value:pushActive,onChanged:pushBusy?null:(v){if(v){activatePush();}else{disablePush();}},title:const Text('Activer les notifications')),
       for(final entry in pushLabels.entries)CheckboxListTile(value:pushPrefs.contains(entry.key),onChanged:pushBusy?null:(v)async{change((){if(v==true){pushPrefs.add(entry.key);}else{pushPrefs.remove(entry.key);}});if(pushActive)await activatePush(prompt:false);},title:Text(entry.value)),
       OutlinedButton(onPressed:pushActive&&!pushBusy?testPush:null,child:const Text('Envoyer une notification de test')),
     ],
     if(pushBusy)const LinearProgressIndicator(),
     if(pushError!=null)Text(pushError!),
     const Text('Aucun contenu de message ni information intime ne figure dans les notifications.',style:TextStyle(fontSize:12)),
   ]))
 ]);
}
