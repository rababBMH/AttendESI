import 'package:dio/dio.dart';
import 'package:pretty_dio_logger/pretty_dio_logger.dart';
import 'package:prof/core/networking/endpoints.dart';

class DioHelper {
  Dio? dio;
  DioHelper() {
    dio ??= Dio(
      BaseOptions(baseUrl: EndPoints.baseUrl, receiveDataWhenStatusError: true),
    );
    dio!.interceptors.add(PrettyDioLogger());
    /*
    dio?.interceptors.add(
      InterceptorsWrapper(
        onRequest: (options, handler) async {
          String? token = await secureStorage.read(key: 'token');

          if (token != null) {
            options.headers["Authorization"] = "Bearer $token";
          }

          return handler.next(options);
        },
      ),
    );
    */
  }

  Future getrequest({
    required String endpoints,
    Map<String, dynamic>? data,
    required String token,
  }) async {
    try {
      Response response = await dio!.get(endpoints, queryParameters: data);
      return response;
    } catch (e) {
      rethrow;
    }
  }

  Future<Response> postrequestwhithtoken({
    required String endpoints,
    required Map<String, dynamic> data,
    required String token,
  }) async {
    try {
      final headers = {
        'Authorization': 'Bearer $token',
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      };

      print("HEADERS SENT:");
      print(headers);

      Response response = await dio!.post(
        endpoints,
        data: data,
        options: Options(headers: headers),
      );

      return response;
    } catch (e) {
      rethrow;
    }
  }

  Future<Response> postrequest({
    required String endpoints,
    required Map<String, dynamic> data,
    String? token,
  }) async {
    try {
      Response response = await dio!.post(
        endpoints,
        data: data,
        options: Options(
          headers: {
            if (token != null) 'Authorization': 'Bearer $token',
            'Content-Type': 'application/json',
            'Accept': 'application/json',
          },
        ),
      );
      return response;
    } catch (e) {
      rethrow;
    }
  }

  Future putrequest({
    required String endpoints,
    required Map<String, dynamic> data,
  }) async {
    try {
      Response response = await dio!.put(
        endpoints,
        data: data,
        options: Options(
          headers: {
            "Content-Type": "application/json",
            "Accept": "application/json",
          },
        ),
      );
      return response;
    } catch (e) {
      rethrow;
    }
  }
}
