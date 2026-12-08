import 'package:flutter/material.dart';

class Ambiance {
  final String id, name, ornament;
  final Color bg, ink, accent, soft, paper, trim;
  const Ambiance(this.id,this.name,this.ornament,this.bg,this.ink,this.accent,this.soft,this.paper,this.trim);
  bool get night => id == 'night';
  static const all = [
    Ambiance('autumn','Cosy automnal','❧',Color(0xfff7eee3),Color(0xff513c32),Color(0xff955337),Color(0xffead5c1),Color(0xfffff5e5),Color(0xffb57849)),
    Ambiance('raw','Brut chic','◇',Color(0xffeae6df),Color(0xff302e2a),Color(0xff4e5148),Color(0xffd9d5cb),Color(0xffefebe2),Color(0xffa38b67)),
    Ambiance('winter','Cocon d’hiver','❄',Color(0xffedf2f7),Color(0xff344453),Color(0xff526d85),Color(0xffdce8f0),Color(0xfff7fbff),Color(0xff8ba9bf)),
    Ambiance('spring','Nature','✿',Color(0xfff5f0e9),Color(0xff414b39),Color(0xff657d58),Color(0xffe5ebd9),Color(0xfffffaf0),Color(0xffa2a984)),
    Ambiance('summer','Été méditerranéen','☼',Color(0xfffaf0dc),Color(0xff54462e),Color(0xff956126),Color(0xfff3dfb2),Color(0xfffff5df),Color(0xffbc9556)),
    Ambiance('night','Minuit','✦',Color(0xff252d40),Color(0xfff5ead7),Color(0xffe8c995),Color(0xff3e4961),Color(0xff303a50),Color(0xffbba16c)),
    Ambiance('romantic','Romantique','♡',Color(0xfffaf0e8),Color(0xff694c52),Color(0xff986974),Color(0xffe9d3d1),Color(0xfffff5ee),Color(0xffba9297)),
  ];
  ThemeData get theme {
    final scheme = ColorScheme.fromSeed(seedColor:accent,brightness:night?Brightness.dark:Brightness.light).copyWith(primary:accent,onPrimary:night?bg:Colors.white,surface:paper,onSurface:ink,secondary:trim);
    final base = ThemeData(useMaterial3:true,colorScheme:scheme,scaffoldBackgroundColor:bg);
    return base.copyWith(textTheme:base.textTheme.apply(bodyColor:ink,displayColor:ink).copyWith(
      headlineSmall:TextStyle(fontFamily:'serif',fontSize:28,color:ink,fontWeight:FontWeight.w400),
      titleLarge:TextStyle(fontFamily:'serif',fontSize:21,color:ink,fontWeight:FontWeight.w400)),
      inputDecorationTheme:InputDecorationTheme(filled:true,fillColor:paper,border:OutlineInputBorder(borderRadius:BorderRadius.circular(14),borderSide:BorderSide(color:trim))),
      filledButtonTheme:FilledButtonThemeData(style:FilledButton.styleFrom(shape:RoundedRectangleBorder(borderRadius:BorderRadius.circular(24)),padding:const EdgeInsets.symmetric(horizontal:18,vertical:12))),
      navigationBarTheme:NavigationBarThemeData(backgroundColor:paper,indicatorColor:soft,height:66),
      appBarTheme:AppBarTheme(backgroundColor:bg,foregroundColor:ink,elevation:0));
  }
  BorderRadius get radius=>BorderRadius.circular(id=='raw'?8:22);
}

class Paper extends StatelessWidget {
  final Ambiance a;
  final Widget child;
  final String? title;
  final Widget? action;
  const Paper(this.a,{super.key,required this.child,this.title,this.action});
  @override Widget build(BuildContext context)=>Container(
    margin:const EdgeInsets.only(bottom:13),padding:const EdgeInsets.all(14),
    decoration:BoxDecoration(color:a.paper,borderRadius:a.radius,border:Border.all(color:a.trim.withAlpha(115)),boxShadow:[BoxShadow(color:a.trim.withAlpha(22),offset:const Offset(2,3),blurRadius:3)]),
    child:Column(crossAxisAlignment:CrossAxisAlignment.stretch,children:[
      if(title!=null) Row(children:[Expanded(child:Text(title!,style:Theme.of(context).textTheme.titleLarge)),if(action!=null) action! else Text(a.ornament,style:TextStyle(color:a.accent,fontSize:23))]),
      if(title!=null) const SizedBox(height:8),
      child
    ]));
}
class Art extends StatelessWidget {
  final Ambiance a;
  final double height;
  const Art(this.a,{super.key,this.height=100});
  @override Widget build(BuildContext context)=>ClipRRect(borderRadius:a.radius,child:Image.asset('assets/themes/${a.id}.png',fit:BoxFit.cover,width:double.infinity,height:height,errorBuilder:(c,e,s)=>Container(height:height,color:a.soft,alignment:Alignment.center,child:Text(a.ornament,style:TextStyle(fontSize:40,color:a.accent)))));
}
class Door extends StatelessWidget {
  final Ambiance a;
  final String icon,title,subtitle;
  final VoidCallback? onTap;
  const Door(this.a,this.icon,this.title,this.subtitle,{super.key,this.onTap});
  @override Widget build(BuildContext context)=>Padding(padding:const EdgeInsets.only(bottom:10),child:Material(color:a.paper,shape:RoundedRectangleBorder(borderRadius:a.radius,side:BorderSide(color:a.trim.withAlpha(110))),child:InkWell(borderRadius:a.radius,onTap:onTap,child:Padding(padding:const EdgeInsets.all(13),child:Row(children:[
    Container(width:52,height:52,alignment:Alignment.center,decoration:BoxDecoration(color:a.soft,borderRadius:BorderRadius.circular(19)),child:Text(icon,style:const TextStyle(fontSize:29))),
    const SizedBox(width:12),Expanded(child:Column(crossAxisAlignment:CrossAxisAlignment.start,children:[Text(title,style:TextStyle(fontSize:18,fontFamily:'serif',color:a.ink)),if(subtitle.isNotEmpty) Text(subtitle,style:TextStyle(fontSize:12,color:a.ink.withAlpha(190)))])),
    Icon(onTap==null?Icons.lock_outline:Icons.chevron_right,color:a.accent,size:21)
  ]))))));
}
