part of 'main.dart';

const occasionLabels={'shopping':'🛒 Courses exceptionnelles','gifts':'🎁 Cadeaux','menu':'🍽️ Menu de fête','guests':'👥 Invités','decor':'🎈 Décorations','tasks':'✅ Préparatifs'};
const occasionIcons={'🎄':'Noël','🎆':'Nouvel An','🎂':'Anniversaire','🏖️':'Vacances','🎉':'Fête','💍':'Mariage','🎁':'Surprise','🍽️':'Repas','✨':'Autre'};
const occasionStages=['Idée','Acheté','Réceptionné','Emballé','Offert'];
String occasionId()=>List.generate(16,(_)=>Random.secure().nextInt(256).toRadixString(16).padLeft(2,'0')).join();

extension NativeOccasions on _MindDaysState {
 Future<void> postOccasion(RowData payload,bool shared)=>mutate('occasion',()=>api.post('/api/entries',{'kind':'occasion','shared':shared,'payload':payload}));
 List<RowData> occasionItems(RowData root)=>rows('occasion').where((r){final p=pOf(r);return p['type']=='item'&&p['parent']==pOf(root)['key']&&p['deleted']!=true&&(r['couple_id']==root['couple_id']||(r['couple_id']==null&&r['owner_id']==uid&&p['secret']==true&&root['couple_id']!=null));}).toList();
 Future<void> createOccasion()async{
  if(writing)return;
  String title='',icon='🎄',date='';
  final result=await showDialog<RowData>(context:context,builder:(ctx)=>StatefulBuilder(builder:(c,update)=>AlertDialog(scrollable:true,title:const Text('Nouvelle occasion'),content:Column(mainAxisSize:MainAxisSize.min,children:[
   TextField(maxLength:100,decoration:const InputDecoration(labelText:'Nom'),onChanged:(v)=>update(()=>title=v.trim())),
   Wrap(spacing:4,children:[for(final e in occasionIcons.entries)ChoiceChip(label:Text('${e.key} ${e.value}'),selected:icon==e.key,onSelected:(_)=>update(()=>icon=e.key))]),
   TextButton(onPressed:()async{final day=await showDatePicker(context:c,initialDate:DateTime.now(),firstDate:DateTime(1900),lastDate:DateTime(2100));if(day!=null&&c.mounted)update(()=>date=dayKey(day));},child:Text(date.isEmpty?'Choisir une date (facultatif)':date)),
  ]),actions:[TextButton(onPressed:()=>Navigator.pop(ctx),child:const Text('Annuler')),FilledButton(onPressed:title.isEmpty?null:()=>Navigator.pop(ctx,<String,dynamic>{'type':'occasion','key':occasionId(),'name':title,'day':date,'icon':icon,'budget':null,'notes':'','sections':['shopping','gifts','menu','guests','decor','tasks'],'archived':false,'eventId':''}),child:const Text('Créer'))])));
  if(result==null||!mounted)return;await postOccasion(result,!solo);
 }
 Future<void> editOccasionItem(RowData root,String section,[RowData? entry])async{
  if(writing)return;
  final old=entry==null?<String,dynamic>{}:pOf(entry),gift=section=='gifts';
  String title=sOf(old['text']),recipient=sOf(old['recipient']),quantity=sOf(old['quantity']);
  bool secret=old['secret']==true;
  final result=await showDialog<RowData>(context:context,builder:(ctx)=>StatefulBuilder(builder:(c,update)=>AlertDialog(scrollable:true,title:Text(gift?'Un cadeau':'Un élément'),content:Column(mainAxisSize:MainAxisSize.min,children:[
   TextFormField(initialValue:title,maxLength:200,decoration:InputDecoration(labelText:gift?'Idée de cadeau':'À ajouter'),onChanged:(v)=>update(()=>title=v.trim())),
   if(gift)TextFormField(initialValue:recipient,maxLength:100,decoration:const InputDecoration(labelText:'Pour qui ?'),onChanged:(v)=>recipient=v.trim())else TextFormField(initialValue:quantity,maxLength:80,decoration:const InputDecoration(labelText:'Quantité (facultative)'),onChanged:(v)=>quantity=v.trim()),
   if(gift&&root['couple_id']!=null)CheckboxListTile(value:secret,onChanged:entry!=null?null:(v)=>update(()=>secret=v??false),title:const Text('🔒 Cadeau surprise privé')),
  ]),actions:[TextButton(onPressed:()=>Navigator.pop(ctx),child:const Text('Annuler')),FilledButton(onPressed:title.isEmpty?null:()=>Navigator.pop(ctx,<String,dynamic>{'type':'item','key':old['key']??occasionId(),'parent':pOf(root)['key'],'section':section,'text':title,'recipient':gift?recipient:'','quantity':gift?'':quantity,'planned':old['planned'],'spent':old['spent'],'url':old['url']??'','notes':old['notes']??'','deleted':false,'secret':secret,'stage':old['stage']??0}),child:const Text('Enregistrer'))])));
  if(result==null||!mounted)return;await postOccasion(result,root['couple_id']!=null&&result['secret']!=true);
 }
 Widget occasionsPage(){
  final roots=rows('occasion').where((r)=>pOf(r)['type']=='occasion').toList();
  final root=roots.where((r)=>pOf(r)['key']==occasionKey).firstOrNull;
  if(root==null)return Column(crossAxisAlignment:CrossAxisAlignment.stretch,children:[headline('Nos occasions'),status('occasion'),FilledButton.icon(onPressed:writing||errors['occasion']!=null?null:createOccasion,icon:const Icon(Icons.add),label:const Text('Créer une occasion')),for(final r in roots)Paper(a,child:ListTile(leading:Text(sOf(pOf(r)['icon']),style:const TextStyle(fontSize:30)),title:Text(sOf(pOf(r)['name'])),subtitle:Text('${sOf(pOf(r)['day'])}${pOf(r)['archived']==true?' · Archivée':''}'),onTap:()=>change(()=>occasionKey=sOf(pOf(r)['key'])))),if(roots.isEmpty&&data.containsKey('occasion'))const Text('Aucune occasion pour le moment.')]);
  final p=pOf(root),items=occasionItems(root);
  final sections=(p['sections'] as List? ?? []).map(sOf).where(occasionLabels.containsKey);
  return Column(crossAxisAlignment:CrossAxisAlignment.stretch,children:[TextButton(onPressed:()=>change(()=>occasionKey=''),child:const Text('← Toutes les occasions')),headline('${p['icon']} ${p['name']}'),status('occasion'),
   for(final section in sections)Paper(a,title:occasionLabels[section],child:Column(crossAxisAlignment:CrossAxisAlignment.stretch,children:[
    for(final item in items.where((r)=>pOf(r)['section']==section))occasionItemTile(root,item,section),
    OutlinedButton.icon(onPressed:writing?null:()=>editOccasionItem(root,section),icon:const Icon(Icons.add),label:const Text('Ajouter'))
   ])),
   OutlinedButton(onPressed:writing?null:()=>postOccasion({...p,'archived':p['archived']!=true},root['couple_id']!=null),child:Text(p['archived']==true?'Réouvrir':'Archiver'))
  ]);
 }
 Widget occasionItemTile(RowData root,RowData row,String section){
  final p=pOf(row),gift=section=='gifts',stage=(p['stage'] is int?p['stage'] as int:0).clamp(0,gift?4:1).toInt(),shared=row['couple_id']!=null;
  return Column(crossAxisAlignment:CrossAxisAlignment.stretch,children:[
   Row(children:[if(!gift)Checkbox(value:stage==1,onChanged:writing?null:(v)=>postOccasion({...p,'stage':v==true?1:0},shared)),Expanded(child:Text('${p['secret']==true?'🔒 ':''}${sOf(p['text'])}${gift&&sOf(p['recipient']).isNotEmpty?' · ${p['recipient']}':''}${!gift&&sOf(p['quantity']).isNotEmpty?' · ${p['quantity']}':''}')),IconButton(tooltip:'Modifier',onPressed:writing?null:()=>editOccasionItem(root,section,row),icon:const Icon(Icons.edit_outlined)),IconButton(tooltip:'Supprimer',onPressed:writing?null:()=>postOccasion({...p,'deleted':true},shared),icon:const Icon(Icons.delete_outline))]),
   if(gift)DropdownButton<int>(value:stage,isExpanded:true,items:[for(var i=0;i<occasionStages.length;i++)DropdownMenuItem(value:i,child:Text(occasionStages[i]))],onChanged:writing?null:(v){if(v!=null)postOccasion({...p,'stage':v},shared);}),
  ]);
 }
}
