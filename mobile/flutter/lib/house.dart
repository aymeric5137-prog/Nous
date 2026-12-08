part of 'main.dart';

int dateDiff(DateTime a,DateTime b)=>DateTime.utc(a.year,a.month,a.day).difference(DateTime.utc(b.year,b.month,b.day)).inDays;
DateTime shiftDay(DateTime d,int n)=>DateTime(d.year,d.month,d.day+n);
DateTime shiftMonth(DateTime d,int n){final first=DateTime(d.year,d.month+n,1),last=DateTime(first.year,first.month+1,0).day;return DateTime(first.year,first.month,d.day>last?last:d.day);}
int positiveInt(dynamic x,int fallback)=>x is int&&x>0?x:fallback;
const repeatMonths={'monthly':1,'quarterly':3,'halfyear':6,'yearly':12};
bool houseDue(RowData rule,DateTime day,List<RowData> occ){
 final start=DateTime.tryParse(sOf(rule['start']));if(start==null||day.isBefore(start))return false;
 final d=dayKey(day),history=occ.where((x)=>x['routine']==rule['key']).toList(),action=history.where((x)=>x['day']==d).firstOrNull;
 if(action?['action']=='postpone')return false;
 if(history.any((x)=>x['action']=='postpone'&&x['to']==d)||['done','undo','skip'].contains(action?['action']))return true;
 final repeat=rule['repeat'],months=repeatMonths[repeat],diff=dateDiff(day,start);
 if(rule['afterDone']==true&&repeat!='once'){
   final previous=history.where((x)=>['done','skip','postpone'].contains(x['action'])&&sOf(x['day']).compareTo(d)<0).toList()..sort((a,b)=>sOf(b['completed']??b['day']).compareTo(sOf(a['completed']??a['day'])));
   final last=previous.firstOrNull;
   if(last?['action']=='postpone')return sOf(last?['to']).compareTo(d)<=0;
   final ref=DateTime.tryParse(sOf(last?['completed']??last?['day']));
   if(ref==null)return true;
   final next=months!=null?shiftMonth(ref,months):shiftDay(ref,repeat=='daily'?1:repeat=='weekly'?7:repeat=='biweekly'?14:positiveInt(rule['interval'],7));
   return !day.isBefore(next);
 }
 if(repeat=='once')return diff==0;
 if(repeat=='daily')return true;
 if(months!=null){final delta=(day.year-start.year)*12+day.month-start.month;return delta>=0&&delta%months==0&&d==dayKey(shiftMonth(start,delta));}
 if(repeat=='interval')return diff%positiveInt(rule['interval'],7)==0;
 final raw=rule['days'];final days=raw is List&&raw.isNotEmpty?raw:[start.weekday%7];
 return days.contains(day.weekday%7)&&(repeat=='weekly'||((diff+(start.weekday-1))~/7)%2==0);
}
String houseAssigned(RowData r,DateTime day,List<RowData> members){
 if(r['assignee']!='rotate')return sOf(r['assignee']);
 final ids=(r['rotation'] as List? ?? []).where((x)=>members.any((m)=>m['key']==x)).map(sOf).toList();
 if(ids.isEmpty)return 'common';final start=DateTime.tryParse(sOf(r['start']));if(start==null)return 'common';final months=repeatMonths[r['repeat']];
 final n=months!=null?((day.year-start.year)*12+day.month-start.month)~/months:dateDiff(day,start)~/(r['repeat']=='daily'?1:r['repeat']=='biweekly'?14:r['repeat']=='interval'?positiveInt(r['interval'],7):7);
 return ids[(n<0?0:n)%ids.length];
}
class HouseTask{
 final RowData rule;final RowData? occurrence;final DateTime day;final String assigned;
 HouseTask(this.rule,this.occurrence,this.day,this.assigned);
 bool get done=>occurrence?['action']=='done';
}
extension NativeHouse on _MindDaysState{
 List<RowData> get houseRows=>rows('household').where(scope).map(pOf).where((p)=>p['deleted']!=true).toList();
 bool get houseConfigured=>houseRows.any((p)=>p['type']=='setup'&&p['key']=='home'&&p['version']==2);
 List<HouseTask> houseTasks({bool mine=false}){
   final h=houseRows,occ=h.where((r)=>r['type']=='occurrence').toList(),m=members,now=dayDate(DateTime.now()),out=<HouseTask>[];
   for(final rule in h.where((r)=>r['type']=='routine')){
     if(!(['personal','general'].contains(rule['room'])||h.any((r)=>r['type']=='room'&&r['key']==rule['room']))||!(['common','rotate'].contains(rule['assignee'])||m.any((p)=>p['key']==rule['assignee'])))continue;
     final start=DateTime.tryParse(sOf(rule['start']));if(start==null)continue;
     final history=occ.where((x)=>x['routine']==rule['key']).toList();
     for(var n=0;n<=366;n++){
       final d=shiftDay(now,-n),key=dayKey(d);if(d.isBefore(start))break;
       if(history.any((x)=>x['day']==key&&x['action']=='postpone'&&sOf(x['to']).compareTo(today)>0))break;
       if(!houseDue(rule,d,history))continue;
       final o=history.where((x)=>x['day']==key).firstOrNull,assigned=houseAssigned(rule,d,m);
       if((!mine||[uid,'common'].contains(assigned))&&o?['action']!='skip'&&!(n>0&&o?['action']=='done'))out.add(HouseTask(rule,o,d,assigned));break;
     }
     for(final o in history.where((x)=>x['action']=='done'&&x['completed']==today)){
       final d=DateTime.tryParse(sOf(o['day']));if(d==null||out.any((t)=>t.rule['key']==rule['key']&&dayKey(t.day)==dayKey(d)))continue;
       final assigned=houseAssigned(rule,d,m);if(!mine||[uid,'common'].contains(assigned))out.add(HouseTask(rule,o,d,assigned));
     }
   }
   out.sort((x,y)=>x.done==y.done?x.day.compareTo(y.day):x.done?1:-1);return out;
 }
 Future<void> houseOccurrence(HouseTask t,String action)=>postEntry('household',{'type':'occurrence','key':'${t.rule['key']}:${dayKey(t.day)}','routine':t.rule['key'],'day':dayKey(t.day),'action':action,'completed':today});
 Widget checklist({bool home=false}){final tasks=houseTasks(mine:home),done=tasks.where((t)=>t.done).length;return Paper(a,title:home?'🏡 Mes petits gestes':'Les petites tâches',action:home?TextButton(onPressed:()=>go('tasks'),child:const Text('Maison ›')):null,child:Column(crossAxisAlignment:CrossAxisAlignment.stretch,children:[Text('$done / ${tasks.length} faits · ${tasks.length-done} à faire'),if(tasks.isEmpty)const Text('Rien à faire pour le moment ♡'),for(final t in home?tasks.take(5):tasks)CheckboxListTile(value:t.done,contentPadding:EdgeInsets.zero,onChanged:writing?null:(v)=>houseOccurrence(t,v==true?'done':'undo'),title:Text(sOf(t.rule['text']),style:TextStyle(decoration:t.done?TextDecoration.lineThrough:null)),subtitle:Text(t.assigned=='common'?'Tâche commune':person(t.assigned)),secondary:t.done?null:PopupMenuButton<String>(onSelected:(v)async{if(v=='skip'){if(await confirmAction('Passer cette tâche cette fois ?')&&mounted)await houseOccurrence(t,'skip');}else{final tomorrow=shiftDay(dayDate(DateTime.now()),1);final to=tomorrow.isAfter(t.day)?tomorrow:shiftDay(t.day,1);await postEntry('household',{'type':'occurrence','key':'${t.rule['key']}:${dayKey(t.day)}','routine':t.rule['key'],'day':dayKey(t.day),'action':'postpone','to':dayKey(to)});}},itemBuilder:(_)=>const [PopupMenuItem(value:'later',child:Text('Demain')),PopupMenuItem(value:'skip',child:Text('Passer cette fois'))]))]));}
 Widget tasksPage()=>Column(crossAxisAlignment:CrossAxisAlignment.stretch,children:[headline('Notre petit cocon'),status('household'),if(!houseConfigured)const Text('Configure les pièces et les membres sur le site avant d’utiliser cette checklist.')else ...[checklist(),for(final room in houseRows.where((r)=>r['type']=='room'))Paper(a,title:sOf(room['name']),child:Column(crossAxisAlignment:CrossAxisAlignment.stretch,children:[for(final r in houseRows.where((r)=>r['type']=='routine'&&r['room']==room['key']))ListTile(contentPadding:EdgeInsets.zero,title:Text(sOf(r['text'])),subtitle:Text(r['assignee']=='common'?'Tâche commune':person(r['assignee'])))]))],const Text('La configuration des pièces et des routines reste disponible sur le site.',style:TextStyle(fontSize:12))]);
}
