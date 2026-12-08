import 'dart:convert';
import 'dart:io';

class Api {
  static const origin = 'https://mind-days.aftech.app';
  final _client = HttpClient()..connectionTimeout = const Duration(seconds: 15);
  Cookie? _session;
  Future<Map<String,dynamic>> get(String path) => _call(path);
  Future<void> login(String email, String password) async {
    await _call('/api/login', {'email':email,'password':password});
    if (_session == null) throw Exception('Session non reçue.');
  }
  Future<void> logout() async {
    try { if (_session != null) await _call('/api/logout', {}); }
    finally { _session = null; }
  }
  Future<Map<String,dynamic>> _call(String path, [Map<String,dynamic>? data]) async {
    final req = await _client.openUrl(data == null ? 'GET' : 'POST', Uri.parse('$origin$path'));
    req.followRedirects = false;
    req.headers.set('Accept','application/json');
    if (_session != null) req.cookies.add(_session!);
    if (data != null) {
      req.headers.set('Origin',origin);
      req.headers.contentType = ContentType.json;
      req.write(jsonEncode(data));
    }
    final res = await req.close().timeout(const Duration(seconds:25));
    final raw = await res.transform(utf8.decoder).join().timeout(const Duration(seconds:25));
    if (res.statusCode < 200 || res.statusCode >= 300) {
      throw Exception('Erreur de connexion ou serveur (${res.statusCode}).');
    }
    final result = jsonDecode(raw);
    if (result is! Map<String,dynamic>) throw Exception('Réponse inattendue.');
    for (final cookie in res.cookies) {
      if (cookie.name == 'nous_session') _session = cookie.value.isEmpty ? null : cookie;
    }
    return result;
  }
  void dispose() { _session = null; _client.close(force:true); }
}
