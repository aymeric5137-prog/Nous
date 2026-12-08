import 'package:flutter/material.dart';
import 'api.dart';

void main() => runApp(MaterialApp(
  title: 'Mind & Days',
  debugShowCheckedModeBanner: false,
  theme: ThemeData(useMaterial3: true, colorScheme: ColorScheme.fromSeed(seedColor: const Color(0xff94705d))),
  darkTheme: ThemeData(useMaterial3: true, colorScheme: ColorScheme.fromSeed(seedColor: const Color(0xff94705d), brightness: Brightness.dark)),
  home: const Preview(),
));

class Preview extends StatefulWidget {
  const Preview({super.key});
  @override
  State<Preview> createState() => _PreviewState();
}

class _PreviewState extends State<Preview> {
  final api = Api();
  final email = TextEditingController();
  final password = TextEditingController();
  Map<String,dynamic>? profile;
  final data = <String,List<Map<String,dynamic>>>{};
  final errors = <String,String>{};
  bool busy = false;
  String? error;
  int tab = 0;
  static const kinds = ['event','meal','task','message'];
  static const labels = {'event':'Planning','meal':'Repas','task':'Maison','message':'Messages'};

  @override
  void dispose() { email.dispose(); password.dispose(); api.dispose(); super.dispose(); }

  Future<void> connect() async {
    if (busy) return;
    if (!email.text.contains('@') || password.text.isEmpty) {
      setState(() => error = 'Renseigne ton adresse et ton mot de passe.');
      return;
    }
    setState(() { busy = true; error = null; });
    try {
      await api.login(email.text.trim(), password.text);
      final me = await api.get('/api/me');
      if (!mounted) return;
      password.clear();
      setState(() { profile = me; tab = 0; });
      await refresh();
    } catch (e) {
      if (mounted) setState(() => error = e.toString());
    } finally { if (mounted) setState(() => busy = false); }
  }

  Future<void> refresh() async {
    final current = profile;
    if (current == null) return;
    await Future.wait(kinds.map((kind) async {
      try {
        final response = await api.get('/api/entries?kind=$kind');
        final values = (response['entries'] as List? ?? []).whereType<Map<String,dynamic>>().toList();
        if (mounted && identical(current,profile)) setState(() { data[kind] = values; errors.remove(kind); });
      } catch (e) {
        if (mounted && identical(current,profile)) setState(() => errors[kind] = e.toString());
      }
    }));
  }

  Future<void> disconnect() async {
    setState(() { profile = null; data.clear(); errors.clear(); busy = true; tab = 0; });
    try { await api.logout(); }
    catch (_) { if (mounted) setState(() => error = 'Session locale fermée ; révocation serveur non confirmée.'); }
    finally { if (mounted) setState(() => busy = false); }
  }

  Map<String,dynamic> payload(Map<String,dynamic> row) => row['payload'] is Map<String,dynamic> ? row['payload'] as Map<String,dynamic> : {};
  String titleOf(Map<String,dynamic> p) {
    for (final k in ['title','text','name','label','recipeName','recipe','dish']) {
      final v = p[k];
      if (v is String && v.trim().isNotEmpty) return v;
    }
    return 'Élément enregistré';
  }

  String get today {
    final n = DateTime.now();
    return '${n.year}-${n.month.toString().padLeft(2,'0')}-${n.day.toString().padLeft(2,'0')}';
  }
  Widget section(String kind, {bool daily = false}) {
    final rows = (data[kind] ?? []).where((e) => !daily || payload(e)['day'] == today || payload(e)['date'] == today).toList();
    return Card(child: Padding(padding: const EdgeInsets.all(16), child: Column(
      crossAxisAlignment: CrossAxisAlignment.start, children: [
        Text(labels[kind]!, style: Theme.of(context).textTheme.titleLarge),
        if (errors[kind] != null) Text(errors[kind]!),
        if (!data.containsKey(kind) && errors[kind] == null) const LinearProgressIndicator(),
        if (data.containsKey(kind) && rows.isEmpty) const Text('Aucun élément.'),
        for (final row in rows) ListTile(
          contentPadding: EdgeInsets.zero,
          title: Text(titleOf(payload(row))),
          subtitle: Text(['day','date','time','endTime','slot'].map((k) => payload(row)[k]).whereType<String>().join(' · ')),
        )
      ],
    )));
  }

  Widget loginPage() => Scaffold(body: SafeArea(child: Center(child: SingleChildScrollView(
    padding: const EdgeInsets.all(24),
    child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
      const Icon(Icons.diversity_1_rounded,size: 68),
      const SizedBox(height: 12),
      Text('Mind & Days',textAlign: TextAlign.center,style: Theme.of(context).textTheme.headlineMedium),
      const Text('Votre quotidien, ensemble.',textAlign: TextAlign.center),
      const SizedBox(height: 24),
      const Text('Aperçu Flutter — lecture seule',textAlign: TextAlign.center),
      const SizedBox(height: 16),
      TextField(controller: email,keyboardType: TextInputType.emailAddress,decoration: const InputDecoration(labelText:'Adresse e-mail',border:OutlineInputBorder())),
      const SizedBox(height: 12),
      TextField(controller: password,obscureText: true,decoration: const InputDecoration(labelText:'Mot de passe',border:OutlineInputBorder()),onSubmitted: (_) => connect()),
      const SizedBox(height: 12),
      if (error != null) Text(error!),
      FilledButton(onPressed: busy ? null : connect,child: Text(busy ? 'Connexion…' : 'Se connecter')),
      const Text('Session en mémoire uniquement.',textAlign: TextAlign.center),
    ]),
  ))));

  @override
  Widget build(BuildContext context) {
    if (profile == null) return loginPage();
    final user = profile?['user'] as Map? ?? {};
    final couple = profile?['couple'] as Map?;
    final name = user['nickname']?.toString().isNotEmpty == true ? user['nickname'] : user['name'];
    final pages = <Widget>[
      Column(crossAxisAlignment: CrossAxisAlignment.stretch,children: [
        Text('Bonjour ${name ?? ''}',style: Theme.of(context).textTheme.headlineSmall),
        Text(couple == null ? 'Mon espace personnel' : 'Notre petite vie'),
        section('event',daily:true),section('meal',daily:true),
      ]),
      Column(children: [section('event'),section('meal'),section('task')]),
      const Card(child: Padding(padding:EdgeInsets.all(18),child:Text('Safe Place : non disponible dans cet aperçu.'))),
      section('message'),
      Column(children: [Text(name?.toString() ?? ''),Text(user['email']?.toString() ?? ''),OutlinedButton(onPressed:disconnect,child:const Text('Se déconnecter'))]),
    ];
    return Scaffold(
      appBar: AppBar(title:const Text('Mind & Days'),actions:[IconButton(onPressed:refresh,icon:const Icon(Icons.refresh),tooltip:'Actualiser')]),
      body: RefreshIndicator(onRefresh:refresh,child: ListView(physics:const AlwaysScrollableScrollPhysics(),padding:const EdgeInsets.all(16),children:[
        const Text('APERÇU FLUTTER • LECTURE SEULE',style:TextStyle(fontSize:11)),
        const SizedBox(height:8), pages[tab],
      ])),
      bottomNavigationBar: NavigationBar(selectedIndex:tab,onDestinationSelected:(i)=>setState(()=>tab=i),destinations:const [
        NavigationDestination(icon:Icon(Icons.home_outlined),label:'Accueil'),
        NavigationDestination(icon:Icon(Icons.calendar_today_outlined),label:'Quotidien'),
        NavigationDestination(icon:Icon(Icons.favorite_border),label:'Nous'),
        NavigationDestination(icon:Icon(Icons.chat_bubble_outline),label:'Messages'),
        NavigationDestination(icon:Icon(Icons.person_outline),label:'Moi'),
      ]),
    );
  }
}
