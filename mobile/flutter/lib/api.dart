import 'dart:convert';
import 'dart:io';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';

class ApiError implements Exception {
  final int status;
  final String message;
  const ApiError(this.status,this.message);
  @override String toString()=>message;
}
class Api {
  static const origin = 'https://mind-days.aftech.app';
  static const _key='mind-days-session-v1';
  final _storage=const FlutterSecureStorage();
  final _client=HttpClient()..connectionTimeout=const Duration(seconds:15);
  Cookie? _session;
  bool storageWarning=false;
  bool get hasSession=>_session!=null;
  Future<bool> restore() async {
    final token=await _storage.read(key:_key);
    if(token==null)return false;
    if(!RegExp(r'^[a-f0-9]{64}$').hasMatch(token)){await _storage.delete(key:_key);return false;}
    _session=Cookie('nous_session',token);
    return true;
  }
  Future<void> clearSession() async {
    _session=null;
    await _storage.delete(key:_key);
  }
  Future<Map<String,dynamic>> get(String path)=>_call(path);
  Future<Map<String,dynamic>> post(String path,Map<String,dynamic> data)=>_call(path,data);
  Future<Map<String,dynamic>> remove(String path)=>_call(path,null,'DELETE');
  Future<void> login(String email,String password) async {
    if(_session!=null){await logout();}
    await _call('/api/login',{'email':email,'password':password});
    if(_session==null)throw const ApiError(0,'Session non reçue.');
  }
  Future<void> logout() async {
    try{if(_session!=null)await _call('/api/logout',{});}
    finally{await clearSession();}
  }
  Future<Map<String,dynamic>> _call(String path,[Map<String,dynamic>? data,String? method]) async {
    final uri=Uri.parse('$origin$path');
    if(uri.origin!=origin)throw const ApiError(0,'Adresse non autorisée.');
    final sent=_session;
    final req=await _client.openUrl(method??(data==null?'GET':'POST'),uri);
    req.followRedirects=false;
    req.headers.set('Accept','application/json');
    if(sent!=null)req.cookies.add(sent);
    if(data!=null||method=='DELETE')req.headers.set('Origin',origin);
    if(data!=null){req.headers.contentType=ContentType.json;req.write(jsonEncode(data));}
    final res=await req.close().timeout(const Duration(seconds:25));
    final raw=await res.transform(utf8.decoder).join().timeout(const Duration(seconds:25));
    dynamic result;
    try{result=jsonDecode(raw);}catch(_){if(res.statusCode>=200&&res.statusCode<300)throw const ApiError(0,'Réponse inattendue.');}
    if(res.statusCode<200||res.statusCode>=300){
      if(res.statusCode==401&&sent!=null&&identical(sent,_session))await clearSession();
      throw ApiError(res.statusCode,result is Map&&result['error'] is String?result['error']:'Erreur serveur (${res.statusCode}).');
    }
    if(path=='/recettes-mind-days.json'&&result is List)return {'recipes':result};
    if(result is! Map<String,dynamic>)throw const ApiError(0,'Réponse inattendue.');
    for(final cookie in res.cookies){
      if(cookie.name!='nous_session')continue;
      if(cookie.value.isEmpty){await clearSession();continue;}
      if(!RegExp(r'^[a-f0-9]{64}$').hasMatch(cookie.value))throw const ApiError(0,'Session invalide.');
      _session=cookie;
      try{await _storage.write(key:_key,value:cookie.value);storageWarning=false;}catch(_){storageWarning=true;}
    }
    return result;
  }
  void dispose(){_session=null;_client.close(force:true);}
}
