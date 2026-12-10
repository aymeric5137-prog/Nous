import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:geolocator/geolocator.dart';
import 'dart:convert';
import 'dart:async';
import 'dart:math';
import 'package:firebase_core/firebase_core.dart';
import 'package:firebase_messaging/firebase_messaging.dart';
import 'api.dart';
import 'design.dart';

part 'features.dart';
part 'daily.dart';
part 'house.dart';
part 'weather.dart';
part 'native_notifications.dart';
part 'occasions.dart';
part 'parity.dart';

final ambiance = ValueNotifier<Ambiance>(Ambiance.all.first);
void main()=>runApp(ValueListenableBuilder<Ambiance>(valueListenable:ambiance,builder:(context,a,_)=>MaterialApp(title:'Mind & Days',debugShowCheckedModeBanner:false,theme:a.theme,home:const MindDays())));

typedef RowData = Map<String,dynamic>;
Map<String,dynamic> pOf(RowData r)=>r['payload'] is Map<String,dynamic>?r['payload'] as Map<String,dynamic>:{};
String sOf(dynamic x)=>x?.toString()??'';
String dayKey(DateTime d)=>'${d.year}-${d.month.toString().padLeft(2,'0')}-${d.day.toString().padLeft(2,'0')}';
DateTime dayDate(DateTime d)=>DateTime(d.year,d.month,d.day);
const months=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
const weekdays=['lundi','mardi','mercredi','jeudi','vendredi','samedi','dimanche'];
String dayLabel(DateTime d)=>'${weekdays[d.weekday-1]} ${d.day} ${months[d.month-1]}';
String timeLabel(TimeOfDay t)=>'${t.hour.toString().padLeft(2,'0')}:${t.minute.toString().padLeft(2,'0')}';
const quotes=['Un petit geste peut changer toute une journée.','Écoutons-nous pour nous comprendre, pas seulement pour répondre.','Il n’est pas nécessaire d’être parfaits pour avancer ensemble.','Aujourd’hui, faisons de la place à ce qui nous rapproche.','Prendre soin de soi, c’est aussi prendre soin de nous.','Les petits moments deviennent de grands souvenirs.','Une équipe, deux personnes, mille façons de s’aimer.'];

class MindDays extends StatefulWidget {
 const MindDays({super.key});
 @override State<MindDays> createState()=>_MindDaysState();
}

class _MindDaysState extends State<MindDays> {
 final api=Api();
 final email=TextEditingController(),password=TextEditingController(),message=TextEditingController(),firstName=TextEditingController();
 final prefs=SharedPreferencesAsync();
 final data=<String,List<RowData>>{},errors=<String,String>{};
 Map<String,dynamic>? profile;
 bool restoring=true,restoreFailed=false;
 bool pushConfigured=false,pushActive=false,pushBusy=false;
 String? pushToken,pushError;
 Set<String> pushPrefs=pushLabels.keys.toSet();
 StreamSubscription<String>? pushTokenSub;
 StreamSubscription<RemoteMessage>? pushMessageSub,pushOpenedSub;
 bool weatherBusy=false;
 String? weatherError;
 RowData? weatherPlace;
 Map<String,RowData> forecasts={};
 DateTime? weatherFetched;
 bool busy=false,writing=false,partnerAllows=false,shoppingIllustrated=true,cycleReady=false;
 DateTime cycleDate=dayDate(DateTime.now());
 List<RowData> periods=[];
 Map<String,dynamic> cycleSharing={};
 String? error,authNotice;
 String authMode='login';
 String occasionKey='',councilTopicId='';
 bool ownPlanningPermission=false;
 String page='home',filter='all',mode='event',view='day',checkin='weather';
 int tab=0;
 DateTime selected=dayDate(DateTime.now());
 List<RowData> recipes=[];
 bool catalogueReady=false;
 static const kinds=['event','meal','global','message','household','shopping','task','council','project','outing','memory','cyclepref','cycleday','avatarpref','comfort','media','journal','need','occasion','wellness','happiness'];
 Ambiance get a=>ambiance.value;
 Map get user=>profile?['user'] as Map? ?? {};
 Map? get couple=>profile?['couple'] as Map?;
 String get uid=>sOf(user['id']);
 String get name=>sOf(user['nickname']).isNotEmpty?sOf(user['nickname']):sOf(user['name']);
 String get partner=>sOf(couple?['partner_nickname']).isNotEmpty?sOf(couple?['partner_nickname']):sOf(couple?['partner_name']);
 bool get solo=>couple==null;
 String get today=>dayKey(DateTime.now());
 List<RowData> rows(String k)=>data[k]??[];
 bool scope(RowData r)=>(r['couple_id']!=null)==!solo;
 String person(dynamic id)=>id==uid?name:id==couple?['partner_id']?partner:members.where((x)=>x['key']==id).map((x)=>sOf(x['name'])).firstOrNull??'';
 List<RowData> get members {
   final h=rows('household').where(scope).map(pOf).where((p)=>p['deleted']!=true).toList();
   final m=<RowData>[{'key':uid,'name':name,'color':'#B88D76'},if(!solo){'key':couple!['partner_id'],'name':partner,'color':'#8EAA91'},...h.where((p)=>p['type']=='member')];
   for(final x in m){final st=h.where((p)=>p['type']=='memberstyle'&&p['key']==x['key']).firstOrNull;if(st!=null)x['color']=st['color'];}
   return m;
 }
 @override void initState(){super.initState();restoreSession();}
 @override void dispose(){pushTokenSub?.cancel();pushMessageSub?.cancel();pushOpenedSub?.cancel();email.dispose();password.dispose();message.dispose();firstName.dispose();api.dispose();super.dispose();}
 String err(Object e)=>e.toString().replaceFirst('Exception: ','');
 void notice(String t){if(mounted)ScaffoldMessenger.of(context).showSnackBar(SnackBar(content:Text(t)));}
 Future<void> openSession()async{
   final me=await api.get('/api/me');
   if(!mounted)return;
   password.clear();
   setState((){profile=me;page='home';tab=0;restoring=false;restoreFailed=false;});
   final saved=await prefs.getString('theme-$uid');
   final mood=await prefs.getString('checkin-$uid');
   if(!mounted||profile!=me)return;
   ambiance.value=Ambiance.all.where((x)=>x.id==saved).firstOrNull??Ambiance.all.first;
   setState(()=>checkin=mood??'weather');
   await loadWeatherPreference();
   await startPush();
   await refresh();
   if(api.storageWarning)notice('Session non conservée : stockage sécurisé indisponible.');
 }
 Future<void> restoreSession()async{
   if(!mounted)return;
   setState((){restoring=true;restoreFailed=false;error=null;});
   try{if(await api.restore())await openSession();}
   catch(e){if(mounted&&!(e is ApiError&&e.status==401))setState(()=>restoreFailed=true);}
   finally{if(mounted)setState(()=>restoring=false);}
 }
 Future<void> connect() async {
   if(busy||restoring)return;
   if(!email.text.contains('@')||password.text.isEmpty){setState(()=>error='Renseigne ton adresse et ton mot de passe.');return;}
   setState((){busy=true;error=null;authNotice=null;});
   try{await api.login(email.text.trim(),password.text);await openSession();}
   catch(e){if(mounted)setState(()=>error=err(e));}
   finally{if(mounted)setState(()=>busy=false);}
 }
 Future<void> refresh() async {
   final current=profile;if(current==null)return;
   await Future.wait(kinds.map((k)async{
     try{final r=await api.get('/api/entries?kind=$k');final list=(r['entries'] as List? ?? []).whereType<RowData>().toList();if(mounted&&identical(current,profile))setState((){data[k]=list;errors.remove(k);});}
     catch(e){if(mounted&&identical(current,profile))setState(()=>errors[k]=err(e));}
   }));
   if(!api.hasSession&&identical(current,profile)){await disconnect();if(mounted)setState(()=>error='Ta session a expiré. Reconnecte-toi.');return;}
   await cycleRefresh();
   await refreshWeather();
   if(!solo){try{final r=await api.get('/api/planning-permissions');if(mounted&&identical(current,profile))setState((){partnerAllows=r['partnerAllows']==true;ownPlanningPermission=r['enabled']==true;});}catch(_){if(mounted&&identical(current,profile))setState((){partnerAllows=false;ownPlanningPermission=false;});}}
 }
 Future<void> reload(String k) async {final current=profile;final r=await api.get('/api/entries?kind=$k');if(mounted&&identical(current,profile))setState((){data[k]=(r['entries'] as List? ?? []).whereType<RowData>().toList();errors.remove(k);});}
 Future<void> mutate(String k,Future<dynamic> Function() action,{String confirmation='Enregistré'}) async {
   if(writing||profile==null)return;
   setState(()=>writing=true);
   try{await action();}catch(e){notice(err(e));if(mounted)setState(()=>writing=false);return;}
   try{await reload(k);if(k=='meal')await reload('shopping');notice(confirmation);}catch(_){notice('Enregistré, mais actualisation impossible.');}
   finally{if(mounted)setState(()=>writing=false);}
 }
 Future<void> disconnect() async {if(writing||pushBusy)return;setState((){profile=null;occasionKey='';councilTopicId='';ownPlanningPermission=false;data.clear();errors.clear();recipes=[];catalogueReady=false;busy=true;tab=0;page='home';message.clear();filter='all';partnerAllows=false;periods=[];cycleSharing={};cycleReady=false;cycleDate=dayDate(DateTime.now());weatherPlace=null;forecasts={};weatherFetched=null;weatherError=null;weatherBusy=false;});try{await stopPushForLogout();await api.logout();}catch(_){if(mounted)setState(()=>error='Session locale fermée ; révocation serveur non confirmée.');}finally{if(mounted)setState(()=>busy=false);}}
 void change(VoidCallback action)=>setState(action);
 void go(String p)=>setState(()=>page=p);
 void nav(int i)=>setState((){councilTopicId='';tab=i;page=['home','daily','nous','messages','moi'][i];});
 String get root=>['home','daily','nous','messages','moi'][tab];
 void selectTheme(Ambiance x){ambiance.value=x;prefs.setString('theme-$uid',x.id);setState((){});}
 void selectCheckin(String x){prefs.setString('checkin-$uid',x);setState(()=>checkin=x);}
 Widget status(String k)=>errors[k]!=null?Text('Indisponible : ${errors[k]}'):!data.containsKey(k)?const LinearProgressIndicator(minHeight:2):const SizedBox.shrink();
 Widget headline(String t)=>Padding(padding:const EdgeInsets.only(bottom:10),child:Text(t,style:TextStyle(fontFamily:'serif',fontSize:29,color:a.ink)));
 Widget door(String icon,String t,String sub,String dest)=>Door(a,icon,t,sub,onTap:()=>go(dest));
 Widget pending(String t)=>Paper(a,title:t,child:const Text('Ce module n’est pas encore porté en Flutter. Utilise le site pour le moment.'));
 void switchAuth(String mode){if(busy)return;setState((){authMode=mode;error=null;authNotice=null;password.clear();});}
 Future<void> submitAuth()async{
   if(authMode=='login'){await connect();return;}
   if(busy)return;
   final mode=authMode,mail=email.text.trim(),name=firstName.text.trim();
   if(!RegExp(r'^[^\s@]+@[^\s@]+\.[^\s@]+$').hasMatch(mail)){setState(()=>error='Renseigne une adresse e-mail valide.');return;}
   if(mode=='register'&&(name.isEmpty||name.length>60||password.text.length<12||password.text.length>128)){setState(()=>error='Indique ton prénom et un mot de passe de 12 à 128 caractères.');return;}
   setState((){busy=true;error=null;authNotice=null;});
   try{
     final result=await api.post('/api/$mode',{'email':mail,if(mode=='register')...{'name':name,'password':password.text}});
     if(!mounted)return;
     password.clear();firstName.clear();
     setState((){authMode='login';authNotice=sOf(result['message']).isEmpty?'Vérifie tes e-mails.':sOf(result['message']);});
   }catch(e){if(mounted)setState(()=>error=err(e));}
   finally{if(mounted)setState(()=>busy=false);}
 }
 Widget login()=>PopScope(canPop:authMode=='login',onPopInvokedWithResult:(didPop,_) {if(!didPop&&!busy)switchAuth('login');},child:Scaffold(body:SafeArea(child:Center(child:SingleChildScrollView(padding:const EdgeInsets.all(24),child:Column(crossAxisAlignment:CrossAxisAlignment.stretch,children:[
   Center(child:ClipRRect(borderRadius:BorderRadius.circular(26),child:Image.asset('assets/brand/icon.png',height:104,width:104))),const SizedBox(height:14),Text('Mind & Days',textAlign:TextAlign.center,style:TextStyle(fontFamily:'serif',fontSize:37,color:a.accent)),const Text('La vie, en harmonie',textAlign:TextAlign.center),const SizedBox(height:22),
   Paper(a,title:const {'login':'Bienvenue dans Mind & Days','register':'Créer mon compte','forgot':'Mot de passe oublié','resend':'Renvoyer le lien'}[authMode],child:AutofillGroup(child:Column(crossAxisAlignment:CrossAxisAlignment.stretch,children:[
     if(authMode=='register')...[
       TextField(controller:firstName,enabled:!busy,maxLength:60,textCapitalization:TextCapitalization.words,autofillHints:const [AutofillHints.givenName],decoration:const InputDecoration(labelText:'Prénom')),
       const SizedBox(height:8),
     ],
     TextField(controller:email,enabled:!busy,keyboardType:TextInputType.emailAddress,autofillHints:const [AutofillHints.email],decoration:const InputDecoration(labelText:'Adresse e-mail')),
     if(authMode=='login'||authMode=='register')...[
       const SizedBox(height:12),TextField(controller:password,enabled:!busy,obscureText:true,autofillHints:[authMode=='register'?AutofillHints.newPassword:AutofillHints.password],decoration:InputDecoration(labelText:'Mot de passe',helperText:authMode=='register'?'12 caractères minimum':null),onSubmitted:(_)=>submitAuth()),
     ],
     if(authMode=='register')const Padding(padding:EdgeInsets.only(top:10),child:Text('Un lien de vérification te sera envoyé par e-mail. Ouvre-le avant de te connecter.')),
     const SizedBox(height:12),if(error!=null)Text(error!,style:TextStyle(color:Theme.of(context).colorScheme.error)),
     if(authNotice!=null)Padding(padding:const EdgeInsets.only(bottom:12),child:Text(authNotice!)),
     FilledButton(onPressed:busy?null:submitAuth,child:Text(busy?'En cours…':authMode=='login'?'Me connecter':authMode=='register'?'Créer mon compte':'Envoyer le lien')),
     if(authMode=='login')...[
       const SizedBox(height:8),OutlinedButton(onPressed:busy?null:()=>switchAuth('register'),child:const Text('Créer un compte')),
       TextButton(onPressed:busy?null:()=>switchAuth('forgot'),child:const Text('Mot de passe oublié')),
       TextButton(onPressed:busy?null:()=>switchAuth('resend'),child:const Text('Renvoyer la vérification')),
     ]else TextButton(onPressed:busy?null:()=>switchAuth('login'),child:const Text('Retour à la connexion')),
   ]))),const Text('Version mobile bêta',textAlign:TextAlign.center,style:TextStyle(fontSize:11))
 ]))))));
 Widget settings()=>Column(crossAxisAlignment:CrossAxisAlignment.stretch,children:[door('👤','Mon compte','Profil et partenaire','account'),door('🔔','Notifications','Messages, rappels et relais','notifications'),door('🌦️','Météo','Localisation ou commune','weather'),headline('Mon ambiance'),const Text('Choisis un décor qui te ressemble.'),const SizedBox(height:10),GridView.count(shrinkWrap:true,physics:const NeverScrollableScrollPhysics(),crossAxisCount:2,childAspectRatio:1.55,mainAxisSpacing:10,crossAxisSpacing:10,children:[for(final x in Ambiance.all)InkWell(onTap:()=>selectTheme(x),child:Container(decoration:BoxDecoration(color:x.paper,borderRadius:x.radius,border:Border.all(color:x.id==a.id?x.accent:x.trim,width:x.id==a.id?2:1)),child:Column(children:[Expanded(child:Art(x,height:90)),Padding(padding:const EdgeInsets.all(7),child:Text('${x.id==a.id?'✓ ':''}${x.name}',style:TextStyle(color:x.ink,fontSize:12))) ])))]),const SizedBox(height:16),Paper(a,title:'Mon accueil',child:Column(children:[for(final x in ['weather','battery','mood'])RadioListTile<String>(value:x,groupValue:checkin,onChanged:(v){if(v!=null)selectCheckin(v);},title:Text({'weather':'Météo intérieure','battery':'Batterie','mood':'Humeur'}[x]!))])),OutlinedButton(onPressed:writing||pushBusy?null:disconnect,child:const Text('Se déconnecter'))]);
 Widget daily()=>Column(crossAxisAlignment:CrossAxisAlignment.stretch,children:[headline(solo?'Mon quotidien':'Notre quotidien'),Row(children:[Expanded(child:door('📅','Planning','','agenda')),const SizedBox(width:8),Expanded(child:door('🎂','Anniversaires','','birthdays'))]),door('🍽️','Menus','Repas du jour et recettes','meals'),door('🛒','Courses','Liste du quotidien','shopping'),door('🫙','Réserves','Frigo, congélateur et placards','stock'),door('🏡','Notre petit cocon','Pièces et tâches','tasks'),door('💬','Conseil de famille','Idées et projets','council'),door('🎁','Nos occasions','Courses de fête et cadeaux','occasions')]);
 Widget food()=>Column(crossAxisAlignment:CrossAxisAlignment.stretch,children:[headline('À table'),door('🍲','Nos menus','Menus du jour et recettes','meals'),door('🧺','Nos courses','Liste de courses','shopping'),door('🫙','Nos réserves','Frigo, congélateur, placard','stock'),door('🥕','On vide le frigo','Des idées anti-gaspillage','fridgeideas')]);
 Widget house()=>Column(crossAxisAlignment:CrossAxisAlignment.stretch,children:[headline(solo?'Ma maison':'Notre maison'),door('🏡','Notre petit cocon','La maison et nos routines','tasks'),door('💬','On en parle ?','Maison, sorties, projets et rêves','council'),door('🧰','Ma boîte à outils','Les petites missions et routines','tools')]);
 Widget moi()=>Column(crossAxisAlignment:CrossAxisAlignment.stretch,children:[headline('Mon espace personnel'),Art(a,height:100),const SizedBox(height:12),door('♡','Ma boîte à bonheur','Mes goûts et mes petits plaisirs','comfort'),door('📓','Mon carnet','Mes pensées personnelles','journal'),door('📝','Mes notes','Mon petit coin à trier','pocket'),door('🌿','Au fil de moi','Quiz et découvertes','portrait'),door('🌸','Mon cycle','Mon rythme et mon cocon','cycle'),door('🧘','Mon énergie','Santé, sommeil et sport','health'),door('🌙','Sommeil','Mes nuits','sleep'),door('📚','Mes inspirations','Livres et films','media'),door('⚙️','Paramètres','Mon ambiance et mon accueil','settings')]);
 Widget screen(){switch(page){
   case 'home':return this.home();
   case 'daily':return daily();
   case 'food':return food();
   case 'house':return house();
   case 'moi':return moi();
   case 'settings':return settings();
   case 'weather':return this.weatherPage();
   case 'notifications':return this.pushPage();
   case 'agenda':return this.agenda();
   case 'birthdays':return this.birthdaysPage();
   case 'meals':return this.mealsPage();
   case 'shopping':return Column(crossAxisAlignment:CrossAxisAlignment.stretch,children:[door('🎉','Courses exceptionnelles','Nos occasions','occasions'),this.shoppingPage()]);
   case 'occasions':return this.occasionsPage();
   case 'stock':return this.stockPage();
   case 'tasks':return this.tasksPage();
   case 'council':return this.councilPage();
   case 'account':return this.accountPage();
   case 'sleep':return this.sleepPage();
   case 'health':return Column(crossAxisAlignment:CrossAxisAlignment.stretch,children:[headline('Mon espace santé'),door('🌙','Sommeil','Mes nuits','sleep'),door('🌸','Mon cycle','Suivi personnel','cycle'),pending('Sport et médicaments')]);
   case 'messages':return this.chat();
   case 'comfort':return this.happinessPage();
   case 'journal':return this.privateNotesPage(false);
   case 'pocket':return this.privateNotesPage(true);
   case 'media':return this.generic('media','Mes inspirations');
   case 'cycle':return this.cyclePage();
   case 'relay':return this.relayPage();
   case 'nous':return pending('Notre Safe Place');
   default:return pending('À retrouver prochainement');
 }}
 @override Widget build(BuildContext context){
   if(restoring)return const Scaffold(body:Center(child:CircularProgressIndicator()));
   if(profile==null&&restoreFailed)return Scaffold(body:SafeArea(child:Center(child:Padding(padding:const EdgeInsets.all(24),child:Column(mainAxisSize:MainAxisSize.min,children:[const Text('Impossible de vérifier ta session. Vérifie ta connexion internet.'),FilledButton(onPressed:restoreSession,child:const Text('Réessayer')),TextButton(onPressed:()async{try{await api.logout();}catch(_){}if(mounted)setState(()=>restoreFailed=false);},child:const Text('Changer de compte'))])))));
   if(profile==null)return login();
   return PopScope(canPop:page==root,onPopInvokedWithResult:(didPop,_) {if(!didPop)go(root);},child:Scaffold(
     appBar:AppBar(leading:page!=root?IconButton(icon:const Icon(Icons.arrow_back),onPressed:()=>go(root)):null,title:Text('Mind & Days',style:TextStyle(fontFamily:'serif',letterSpacing:1.3,fontSize:26,color:a.accent)),actions:[IconButton(onPressed:()=>go('settings'),icon:const Icon(Icons.settings_outlined),tooltip:'Paramètres')]),
     body:Stack(children:[Positioned.fill(child:Opacity(opacity:.17,child:Image.asset('assets/themes/${a.id}.png',fit:BoxFit.cover,errorBuilder:(c,e,s)=>const SizedBox.shrink()))),RefreshIndicator(onRefresh:refresh,child:ListView(key:ValueKey(page),physics:const AlwaysScrollableScrollPhysics(),padding:const EdgeInsets.fromLTRB(12,4,12,22),children:[if(writing)const LinearProgressIndicator(minHeight:2),screen()]))]),
     bottomNavigationBar:NavigationBar(selectedIndex:tab,onDestinationSelected:nav,destinations:const [NavigationDestination(icon:Icon(Icons.home_outlined),label:'Accueil'),NavigationDestination(icon:Icon(Icons.calendar_today_outlined),label:'Quotidien'),NavigationDestination(icon:Icon(Icons.favorite_border),label:'Nous'),NavigationDestination(icon:Icon(Icons.chat_bubble_outline),label:'Messages'),NavigationDestination(icon:Icon(Icons.person_outline),label:'Moi')])
   ));
 }
}
