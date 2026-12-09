part of 'main.dart';

extension NativeWeather on _MindDaysState {
 Future<void> loadWeatherPreference()async{
   final current=profile;
   try{final raw=await prefs.getString('weather-place-$uid');if(!mounted||!identical(profile,current)||raw==null)return;final value=jsonDecode(raw);if(value is Map<String,dynamic>)change(()=>weatherPlace=value);}catch(_){}
 }
 Future<void> setWeatherPlace(RowData? place)async{
   if(profile==null)return;
   final key='weather-place-$uid';
   change((){weatherPlace=place;forecasts={};weatherFetched=null;weatherError=null;});
   if(place==null){await prefs.remove(key);return;}
   await prefs.setString(key,jsonEncode(place));
   await refreshWeather(force:true);
 }
 Future<void> gpsWeather()async{
   if(weatherBusy||profile==null)return;
   final current=profile;
   change((){weatherBusy=true;weatherError=null;});
   try{
     if(!await Geolocator.isLocationServiceEnabled())throw Exception('Active la localisation du téléphone.');
     var permission=await Geolocator.checkPermission();
     if(permission==LocationPermission.denied)permission=await Geolocator.requestPermission();
     if(permission==LocationPermission.deniedForever)throw Exception('Localisation refusée. Tu peux modifier cette autorisation dans les réglages Android ou choisir une commune.');
     if(permission!=LocationPermission.whileInUse&&permission!=LocationPermission.always)throw Exception('Localisation non autorisée. Choisis une commune si tu préfères.');
     final position=await Geolocator.getCurrentPosition(locationSettings:const LocationSettings(accuracy:LocationAccuracy.medium,timeLimit:Duration(seconds:20)));
     if(!mounted||!identical(current,profile))return;
     // Rounded to roughly 1 km; no continuous tracking or partner sharing.
     final place=<String,dynamic>{'name':'Ma position','latitude':double.parse(position.latitude.toStringAsFixed(2)),'longitude':double.parse(position.longitude.toStringAsFixed(2))};
     change(()=>weatherBusy=false);
     await setWeatherPlace(place);
   }catch(e){if(mounted&&identical(current,profile))change(()=>weatherError=err(e));}
   finally{if(mounted&&identical(current,profile))change(()=>weatherBusy=false);}
 }
 Future<void> searchWeather()async{
   final query=await askText('Choisir une commune','Ville ou code postal',max:100);
   if(query==null||query.trim().length<2||!mounted||profile==null)return;
   final current=profile;
   change((){weatherBusy=true;weatherError=null;});
   try{
     final result=await api.get('/api/weather/search?name=${Uri.encodeQueryComponent(query)}');
     if(!mounted||!identical(current,profile))return;
     final cities=(result['results'] as List? ?? []).whereType<RowData>().toList();
     if(cities.isEmpty){change(()=>weatherError='Aucune commune trouvée.');return;}
     final chosen=await showDialog<RowData>(context:context,builder:(ctx)=>SimpleDialog(title:const Text('Choisis ta commune'),children:[for(final city in cities)SimpleDialogOption(onPressed:()=>Navigator.pop(ctx,city),child:Text([sOf(city['name']),sOf(city['admin2']),sOf(city['country'])].where((x)=>x.isNotEmpty).join(' · ')))]));
     if(chosen==null||!mounted||!identical(current,profile))return;
     change(()=>weatherBusy=false);
     await setWeatherPlace({'name':chosen['name'],'latitude':chosen['latitude'],'longitude':chosen['longitude']});
   }catch(e){if(mounted&&identical(current,profile))change(()=>weatherError=err(e));}
   finally{if(mounted&&identical(current,profile))change(()=>weatherBusy=false);}
 }
 Future<void> refreshWeather({bool force=false})async{
   final current=profile,place=weatherPlace;
   if(current==null||place==null||weatherBusy)return;
   if(!force&&weatherFetched!=null&&DateTime.now().difference(weatherFetched!).inMinutes<30)return;
   change(()=>weatherBusy=true);
   try{
     final result=await api.get('/api/weather/forecast?latitude=${place['latitude']}&longitude=${place['longitude']}');
     final d=result['daily'] as Map,days=d['time'] as List;
     final next=<String,RowData>{};
     for(var i=0;i<days.length;i++){next[sOf(days[i])]={'min':(d['temperature_2m_min'] as List)[i],'max':(d['temperature_2m_max'] as List)[i],'rain':(d['precipitation_probability_max'] as List)[i],'wind':(d['wind_speed_10m_max'] as List)[i],'code':(d['weather_code'] as List)[i]};}
     if(mounted&&identical(profile,current)&&identical(weatherPlace,place))change((){forecasts=next;weatherFetched=DateTime.now();weatherError=null;});
   }catch(e){if(mounted&&identical(current,profile)&&identical(weatherPlace,place))change(()=>weatherError='Prévisions indisponibles. Réessaie.');}
   finally{if(mounted&&identical(current,profile))change(()=>weatherBusy=false);}
 }
 String weatherIcon(dynamic value){final code=value is num?value.toInt():-1;if(code>=95)return '⛈️';if(code==85||code==86||(code>=71&&code<=77))return '❄️';if(code==45||code==48)return '🌫️';if(code>=51)return '🌧️';if(code==0)return '☀️';if(code==1||code==2)return '🌤️';return '☁️';}
 String temperature(dynamic n)=>n is num&&n.isFinite?'${n.round()}°':'—';
 Widget weatherChip(DateTime day,{bool link=false}){
   final f=forecasts[dayKey(day)];
   if(f==null){return link?TextButton.icon(onPressed:()=>go('weather'),icon:const Icon(Icons.wb_cloudy_outlined,size:18),label:Text(weatherPlace==null?'Ma météo':weatherBusy?'Météo…':'Météo indisponible')):const SizedBox.shrink();}
   final label='${weatherIcon(f['code'])} ${temperature(f['min'])} / ${temperature(f['max'])}';
   return link?TextButton(onPressed:()=>go('weather'),child:Text('$label · ${weatherPlace?['name']??''}')):Text(label,style:TextStyle(color:a.accent,fontSize:13));
 }
 Widget weatherPage()=>Column(crossAxisAlignment:CrossAxisAlignment.stretch,children:[
   headline('Ma météo'),
   Paper(a,title:'Ma localisation',child:Column(crossAxisAlignment:CrossAxisAlignment.stretch,children:[
     Text(weatherPlace==null?'Choisis un lieu pour afficher la météo.':sOf(weatherPlace?['name'])),
     const Text('La position est utilisée seulement à ta demande pour les prévisions. Elle n’est pas partagée avec ton partenaire.'),
     const SizedBox(height:8),
     FilledButton.icon(onPressed:weatherBusy?null:gpsWeather,icon:const Icon(Icons.my_location),label:const Text('Utiliser ma position')),
     OutlinedButton(onPressed:weatherBusy?null:searchWeather,child:const Text('Choisir une commune')),
     if(weatherPlace!=null)TextButton(onPressed:weatherBusy?null:()=>setWeatherPlace(null),child:const Text('Désactiver la météo')),
     if(weatherBusy)const LinearProgressIndicator(),
     if(weatherError!=null)Text(weatherError!),
   ])),
   if(forecasts.isNotEmpty)Paper(a,title:'Prévisions',action:IconButton(onPressed:weatherBusy?null:()=>refreshWeather(force:true),icon:const Icon(Icons.refresh)),child:Column(children:[for(final entry in forecasts.entries.take(7))ListTile(contentPadding:EdgeInsets.zero,title:Text(dayLabel(DateTime.parse(entry.key))),subtitle:Text('Pluie : ${entry.value['rain']??'—'} % · Vent : ${entry.value['wind']??'—'} km/h'),trailing:weatherChip(DateTime.parse(entry.key)))]))
 ]);
}
