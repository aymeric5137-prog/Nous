part of 'main.dart';

const councilCategories=['Maison','Famille','Sorties','Voyages','Projets','Rêves','Les petits couacs','Autres'];

extension NativeParity on _MindDaysState {
 Future<void> profileAction(Future<void> Function() action)async{
   if(writing||profile==null)return;final before=profile;
   change(()=>writing=true);
   try{await action();if(!mounted||!identical(profile,before))return;final me=await api.get('/api/me');if(!mounted||!identical(profile,before))return;change((){if(couple?['id']!=(me['couple'] as Map?)?['id']){data.clear();errors.clear();filter='all';}profile=me;});await refresh();notice('Enregistré.');}
   catch(e){notice(err(e));}finally{if(mounted)change(()=>writing=false);}
 }
 Future<void> editAccount()async{
   final first=await askText('Mon profil','Prénom',initial:sOf(user['name']),max:60);
   if(first==null||first.isEmpty||!mounted)return;
   final nick=await askText('Mon profil','Surnom facultatif',initial:sOf(user['nickname']),max:60);
   if(nick==null||!mounted)return;
   await profileAction(()async{await api.post('/api/profile',{'name':first,'nickname':nick});});
 }
 Future<void> invitePartner()async{
   final mail=await askText('Inviter mon partenaire','Adresse e-mail',max:254);
   if(mail==null||mail.isEmpty||!mounted)return;
   if(!RegExp(r'^[^\s@]+@[^\s@]+\.[^\s@]+$').hasMatch(mail)){notice('Adresse e-mail invalide.');return;}
   if(!await confirmAction('Envoyer une invitation à $mail ?')||!mounted)return;
   await profileAction(()async{await api.post('/api/invite',{'email':mail});await api.post('/api/entries',{'kind':'appmode','shared':false,'payload':{'mode':'couple'}});});
 }
 Future<void> acceptPartner()async{
   final link=await askText('Accepter une invitation','Lien reçu par e-mail',max:500);
   if(link==null||!mounted)return;
   final token=RegExp(r'^[a-f0-9]{64}$').hasMatch(link)?link:RegExp(r'#invite=([a-f0-9]{64})$').firstMatch(link)?.group(1);
   if(token==null){notice('Lien d’invitation invalide.');return;}
   if(!await confirmAction('Associer ton compte au partenaire qui t’a invité ?')||!mounted)return;
   await profileAction(()async{await api.post('/api/accept',{'token':token});});
 }
 Future<void> planningPermission(bool enabled)async{
   if(writing)return;change(()=>writing=true);
   try{await api.post('/api/planning-permissions',{'enabled':enabled});final r=await api.get('/api/planning-permissions');if(mounted)change(()=>ownPlanningPermission=r['enabled']==true);notice('Autorisation enregistrée.');}catch(e){notice(err(e));}finally{if(mounted)change(()=>writing=false);}
 }
 Widget accountPage()=>Column(crossAxisAlignment:CrossAxisAlignment.stretch,children:[
   headline('Mon compte'),Paper(a,title:'Mon profil',child:Column(crossAxisAlignment:CrossAxisAlignment.stretch,children:[Text(name),Text(sOf(user['email'])),OutlinedButton(onPressed:writing?null:editAccount,child:const Text('Modifier mon profil'))])),
   Paper(a,title:solo?'Mon mode de vie':'Notre couple',child:Column(crossAxisAlignment:CrossAxisAlignment.stretch,children:[
     if(solo)...[const Text('Tu peux utiliser Mind & Days en solo ou inviter ton partenaire. Ton historique privé reste personnel.'),FilledButton(onPressed:writing?null:invitePartner,child:const Text('Inviter mon partenaire')),OutlinedButton(onPressed:writing?null:acceptPartner,child:const Text('Accepter une invitation'))]else ...[Text('Associé à $partner'),SwitchListTile(contentPadding:EdgeInsets.zero,value:ownPlanningPermission,onChanged:writing?null:planningPermission,title:const Text('Autoriser mon partenaire à modifier mes rendez-vous partagés'))],
   ]))
 ]);
 DateTime birthdayDate(RowData r,int year){final raw=DateTime.tryParse(sOf(pOf(r)['day']));if(raw==null)return DateTime(year,12,31);final max=DateTime(year,raw.month+1,0).day;return DateTime(year,raw.month,raw.day>max?max:raw.day);}
 DateTime nextBirthday(RowData r){final now=dayDate(DateTime.now()),d=birthdayDate(r,now.year);return d.isBefore(now)?birthdayDate(r,now.year+1):d;}
 Future<void> createBirthday()async{
   final first=await askText('Nouvel anniversaire','Prénom',max:60);if(first==null||first.isEmpty||!mounted)return;
   final last=await askText('Nouvel anniversaire','Nom (facultatif)',max:59);if(last==null||!mounted)return;
   final d=await showDatePicker(context:context,initialDate:DateTime.now(),firstDate:DateTime(1900),lastDate:DateTime.now());if(d==null||!mounted)return;
   final reminder=await showDialog<String>(context:context,builder:(ctx)=>SimpleDialog(title:const Text('Petit rappel'),children:[for(final e in {'0':'Le jour J','2':'2 jours avant + le jour J','3':'3 jours avant + le jour J','none':'Aucun'}.entries)SimpleDialogOption(onPressed:()=>Navigator.pop(ctx,e.key),child:Text(e.value))]));
   if(reminder==null||!mounted)return;final before=int.tryParse(reminder)??0;
   await postEntry('event',{'eventType':'birthday','title':[first,last].where((x)=>x.isNotEmpty).join(' '),'firstName':first,'lastName':last,'day':dayKey(d),'icon':'🎉','importance':reminder=='none'?'silent':before>0?'important':'normal','giftReminder':before>0,'giftLead':before,'wishReminder':reminder!='none'});
 }
 Future<void> deleteOwn(String kind,RowData row)async{if(row['owner_id']!=uid)return;if(await confirmAction('Supprimer cet élément ?')&&mounted)await mutate(kind,()=>api.remove('/api/entries/${row['id']}'));}
 Widget birthdaysPage(){final list=rows('event').where((r)=>pOf(r)['eventType']=='birthday').toList()..sort((x,y)=>nextBirthday(x).compareTo(nextBirthday(y)));return Column(crossAxisAlignment:CrossAxisAlignment.stretch,children:[
   headline('🎉 Anniversaires'),FilledButton.icon(onPressed:writing?null:createBirthday,icon:const Icon(Icons.add),label:const Text('Ajouter un anniversaire')),const SizedBox(height:12),status('event'),
   for(final r in list)Paper(a,child:ListTile(contentPadding:EdgeInsets.zero,title:Text(label(r)),subtitle:Text(dayKey(nextBirthday(r))==today?'Aujourd’hui !':dayLabel(nextBirthday(r))),trailing:r['owner_id']==uid?IconButton(onPressed:writing?null:()=>deleteOwn('event',r),icon:const Icon(Icons.delete_outline)):null))
 ]);}
 List<RowData> councilNotes(RowData topic)=>rows('council').where((r)=>pOf(r)['topicId']==topic['id']&&r['couple_id']==topic['couple_id']).toList()..sort((a,b)=>(a['created_at'] as num? ?? 0).compareTo(b['created_at'] as num? ?? 0));
 bool councilArchived(RowData topic)=>pOf(councilNotes(topic).where((r)=>['archive','reopen'].contains(pOf(r)['type'])).lastOrNull??{})['type']=='archive';
 Future<void> newCouncilTopic(String category)async{
   final title=await askText('Une idée ou un sujet','Titre',max:120);if(title==null||title.isEmpty||!mounted)return;
   final text=await askText('Une idée ou un sujet','Un petit mot facultatif',max:2000);if(text==null||!mounted)return;
   await postEntry('council',{'title':title,'category':category,'text':text});
 }
 Future<void> councilAction(RowData topic,RowData payload)=>postEntry('council',{'topicId':topic['id'],...payload},shared:topic['couple_id']!=null);
 Future<void> councilText(RowData topic,String type)async{
   final text=await askText(type=='checkitem'?'Une petite étape':'Une petite pensée','Texte',max:type=='checkitem'?180:2000);
   if(text!=null&&text.isNotEmpty&&mounted)await councilAction(topic,{'type':type,'text':text});
 }
 Widget councilPage(){final topics=rows('council').where((r)=>scope(r)&&pOf(r)['topicId']==null).toList();final topic=topics.where((r)=>r['id']==councilTopicId).firstOrNull;
   if(topic!=null){final notes=councilNotes(topic),archived=councilArchived(topic);return Column(crossAxisAlignment:CrossAxisAlignment.stretch,children:[
     TextButton(onPressed:()=>change(()=>councilTopicId=''),child:const Text('‹ Toutes les envies')),headline(label(topic)),if(sOf(pOf(topic)['text']).isNotEmpty)Text(sOf(pOf(topic)['text'])),
     Paper(a,title:'Nos idées en vrac',child:Column(children:[for(final item in notes.where((r)=>pOf(r)['type']=='checkitem'))CheckboxListTile(contentPadding:EdgeInsets.zero,value:pOf(notes.where((r)=>pOf(r)['type']=='checkstate'&&pOf(r)['itemId']==item['id']).lastOrNull??{})['done']==true,title:Text(label(item)),onChanged:writing||archived?null:(v)=>councilAction(topic,{'type':'checkstate','itemId':item['id'],'done':v==true})),if(!archived)TextButton.icon(onPressed:writing?null:()=>councilText(topic,'checkitem'),icon:const Icon(Icons.add),label:const Text('Ajouter une étape'))])),
     Paper(a,title:'Et vous, vous en pensez quoi ?',child:Column(crossAxisAlignment:CrossAxisAlignment.stretch,children:[for(final item in notes.where((r)=>['comment','proposal'].contains(pOf(r)['type'])))ListTile(contentPadding:EdgeInsets.zero,title:Text(label(item)),subtitle:Text(person(item['owner_id']))),if(!archived)FilledButton(onPressed:writing?null:()=>councilText(topic,'comment'),child:const Text('Partager un commentaire'))])),
     OutlinedButton(onPressed:()=>go('agenda'),child:const Text('Ouvrir le planning')),TextButton(onPressed:writing?null:()=>councilAction(topic,{'type':archived?'reopen':'archive'}),child:Text(archived?'Rouvrir':'Archiver'))
   ]);}
   return Column(crossAxisAlignment:CrossAxisAlignment.stretch,children:[headline(solo?'Mes projets':'Conseil de famille'),status('council'),for(final category in councilCategories)Paper(a,title:category,action:IconButton(onPressed:writing?null:()=>newCouncilTopic(category),icon:const Icon(Icons.add_circle_outline)),child:Column(children:[for(final r in topics.where((r)=>pOf(r)['category']==category))ListTile(contentPadding:EdgeInsets.zero,title:Text(label(r)),subtitle:councilArchived(r)?const Text('Archivé'):null,onTap:()=>change(()=>councilTopicId=sOf(r['id'])),trailing:const Icon(Icons.chevron_right))]))]);}
 Future<void> addSleep()async{
   final d=await showDatePicker(context:context,initialDate:DateTime.now(),firstDate:DateTime(2000),lastDate:DateTime.now());if(d==null||!mounted)return;
   final value=await askText('Ma nuit','Durée en heures (ex. 7,5)',max:8);if(value==null||!mounted)return;
   final hours=double.tryParse(value.replaceAll(',','.'));if(hours==null||!hours.isFinite||hours<0||hours>24){notice('Durée invalide.');return;}
   final quality=await showDialog<String>(context:context,builder:(ctx)=>SimpleDialog(title:const Text('Qualité du sommeil'),children:[for(final e in {'good':'Bonne','average':'Moyenne','poor':'Mauvaise'}.entries)SimpleDialogOption(onPressed:()=>Navigator.pop(ctx,e.key),child:Text(e.value))]));if(quality==null||!mounted)return;
   await postEntry('wellness',{'type':'sleep','day':dayKey(d),'hours':hours,'quality':quality},shared:false);
 }
 Widget sleepPage()=>Column(crossAxisAlignment:CrossAxisAlignment.stretch,children:[headline('Sommeil'),const Text('Note tes nuits si tu en as envie, sans objectif imposé.'),FilledButton(onPressed:writing?null:addSleep,child:const Text('Enregistrer une nuit')),status('wellness'),for(final r in rows('wellness').where((r)=>r['owner_id']==uid&&r['couple_id']==null&&pOf(r)['type']=='sleep').take(14))Paper(a,child:ListTile(contentPadding:EdgeInsets.zero,title:Text('${pOf(r)['day']} · ${pOf(r)['hours']} h'),subtitle:Text({'good':'Bonne','average':'Moyenne','poor':'Mauvaise'}[pOf(r)['quality']]??''),trailing:IconButton(onPressed:writing?null:()=>deleteOwn('wellness',r),icon:const Icon(Icons.delete_outline))))]);
 Future<void> addPrivateNote(bool pocket)async{
   final text=await askText(pocket?'Mon petit coin à trier':'Mon carnet','Mes pensées',max:pocket?1000:2000);
   if(text==null||text.isEmpty||!mounted)return;
   await postEntry('journal',pocket?{'type':'pocket','text':text,'color':0}:{'text':text,'drawing':[],'background':'#fffcf5','version':1},shared:false);
 }
 Widget privateNotesPage(bool pocket){final notes=rows('journal').where((r)=>r['owner_id']==uid&&r['couple_id']==null&&(pOf(r)['type']=='pocket')==pocket).toList();return Column(crossAxisAlignment:CrossAxisAlignment.stretch,children:[
   headline(pocket?'Mon petit coin à trier':'Mon carnet'),const Text('Tes notes restent privées.'),FilledButton.icon(onPressed:writing?null:()=>addPrivateNote(pocket),icon:const Icon(Icons.edit_note),label:const Text('Déposer une pensée')),status('journal'),
   for(final r in notes)Paper(a,child:Column(crossAxisAlignment:CrossAxisAlignment.stretch,children:[Text(sOf(pOf(r)['text']).isEmpty?'Une page dessinée':sOf(pOf(r)['text'])),if(pOf(r)['drawing'] is List&&(pOf(r)['drawing'] as List).isNotEmpty)const Text('Dessin disponible sur le site.',style:TextStyle(fontSize:11)),Align(alignment:Alignment.centerRight,child:IconButton(onPressed:writing?null:()=>deleteOwn('journal',r),icon:const Icon(Icons.delete_outline)))])),
   Text(pocket?'Le tri et le transfert des notes restent à porter.':'Le dessin, les stickers et le partage de pages restent à porter.',style:const TextStyle(fontSize:12))
 ]);}
 static const comforts=['Un câlin','Du calme','Être écouté(e)','Un coup de main','Une boisson chaude','Un bain chaud','Un film sous le plaid','Une gourmandise','Ma musique','Prendre l’air','Un moment seule ou seul','Un soin','Une sieste','Lire quelques pages','Une petite sortie'];
 Set<String> get ownComforts=>(rows('happiness').where((r)=>r['owner_id']==uid&&r['couple_id']==null).map(pOf).firstOrNull?['comforts'] as List? ?? []).whereType<String>().toSet();
 Future<void> saveComforts()async{
   if(writing||!data.containsKey('happiness')||errors['happiness']!=null)return;
   final selected=ownComforts;
   final result=await showDialog<bool>(context:context,builder:(ctx)=>StatefulBuilder(builder:(ctx,update)=>AlertDialog(title:const Text('Mes petits bonheurs'),scrollable:true,content:Wrap(spacing:6,children:[for(final x in {...comforts,...selected})FilterChip(label:Text(x),selected:selected.contains(x),onSelected:(v)=>update((){if(v){if(selected.length<60)selected.add(x);}else{selected.remove(x);}}))]),actions:[TextButton(onPressed:()=>Navigator.pop(ctx,false),child:const Text('Annuler')),FilledButton(onPressed:()=>Navigator.pop(ctx,true),child:const Text('Enregistrer'))])));
   if(result==true&&mounted)await postEntry('happiness',{'comforts':selected.toList()},shared:false);
 }
 Widget happinessPage(){final own=ownComforts,choices=own.isEmpty?comforts:own.toList(),index=DateTime.now().millisecondsSinceEpoch~/86400000%choices.length;return Column(crossAxisAlignment:CrossAxisAlignment.stretch,children:[headline('Ma boîte à bonheur'),Art(a,height:100),const SizedBox(height:12),Paper(a,title:'Ma petite inspiration du jour',child:Text('Et si je m’offrais… ${choices[index]} ?')),status('happiness'),Paper(a,title:'Mes petits bonheurs',child:Column(crossAxisAlignment:CrossAxisAlignment.stretch,children:[Wrap(spacing:5,children:[for(final x in own)Chip(label:Text(x))]),FilledButton(onPressed:writing||!data.containsKey('happiness')||errors['happiness']!=null?null:saveComforts,child:const Text('Choisir mes petits plaisirs'))])),const Text('Les tests magazine et les préférences partagées restent à porter.',style:TextStyle(fontSize:12))]);}
}
