import 'package:admin/core/navigation/app_routes.dart';
import 'package:admin/core/networking/endpoints.dart';
import 'package:admin/core/utils/secire_storage.dart';
import 'package:admin/core/utils/service_locator.dart';
import 'package:dio/dio.dart';
import 'package:go_router/go_router.dart';
import 'package:pretty_dio_logger/pretty_dio_logger.dart';

class DioHelper {
  Dio? dio;
  DioHelper() {
    dio ??= Dio(
      BaseOptions(baseUrl: EndPoints.baseUrl, receiveDataWhenStatusError: true),
    );

    dio!.interceptors.add(PrettyDioLogger());

    dio!.interceptors.add(
      InterceptorsWrapper(
        onError: (DioException e, ErrorInterceptorHandler handler) async {
          // 1. Get flags from the request options
          bool isTemporary = e.requestOptions.extra['isTemporary'] ?? false;
          bool needsToken = e.requestOptions.extra['needsToken'] ?? true;

          // 2. Only attempt refresh if:
          // - It's a 401
          // - It's NOT a public request (needsToken == true)
          // - It's NOT a temporary token (isTemporary == false)
          // - It's NOT already a retry
          if (e.response?.statusCode == 401 &&
              needsToken &&
              !isTemporary &&
              e.requestOptions.extra['isRetry'] != true) {
            try {
              String? oldRefreshToken = await sl<SecureStorage>()
                  .getrefreshToken();

              if (oldRefreshToken != null) {
                Response? response = await refreshTokenMethod(oldRefreshToken);

                if (response != null && response.statusCode == 201) {
                  String newAccess = response.data['access_token'];
                  String newRefresh = response.data['refresh_token'];

                  await sl<SecureStorage>().setAccessToken(newAccess);
                  await sl<SecureStorage>().setRefreshToken(newRefresh);

                  final options = e.requestOptions;
                  options.headers["Authorization"] = "Bearer $newAccess";
                  options.extra['isRetry'] = true;

                  final retryResponse = await dio!.fetch(options);
                  return handler.resolve(retryResponse);
                }
              }
            } catch (err) {
              await sl<SecureStorage>().removeaccessToken();
              await sl<SecureStorage>().removerefreshToken();
              //navigate to login
              sl<GoRouter>().pushReplacement(AppRoutes.login);
              return handler.next(e);
            }
          }
          return handler.next(e);
        },
      ),
    );
  }
 // ------------------- GET avec support query params -------------------
  Future<Response> getrequest({
    required String endpoints,
    Map<String, dynamic>? queryParameters, // <-- ajouté
  }) async {
    try {
      return await dio!.get(
        endpoints,
        queryParameters: queryParameters, // <-- passe les query params à Dio
        options: Options(
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
          },
          extra: {'isTemporary': false, 'needsToken': true, 'isRetry': false},
        ),
      );
    } catch (e) {
      rethrow;
    }
  }

  // ------------------- POST WITH TOKEN (Access or Temporary) -------------------
  Future<Response> postrequestwhithtoken({
    required String endpoints,
    required Map<String, dynamic> data,
    required String token,
    required bool isTemporary,
  }) async {
    try {
      return await dio!.post(
        endpoints,
        data: data,
        options: Options(
          headers: {
            'Authorization': 'Bearer $token',
            'Content-Type': 'application/json',
            'Accept': 'application/json',
          },
          extra: {'isTemporary': isTemporary, 'needsToken': true},
        ),
      );
    } catch (e) {
      rethrow;
    }
  }

  // ------------------- PUBLIC POST (No Token) -------------------
  Future<Response> postrequest({
    required String endpoints,
    required Map<String, dynamic> data,
  }) async {
    try {
      return await dio!.post(
        endpoints,
        data: data,
        options: Options(
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
          },
          extra: {
            'needsToken': false, // Tell interceptor this is a public request
          },
        ),
      );
    } catch (e) {
      rethrow;
    }
  }

  // ------------------- REFRESH METHOD -------------------
  Future<Response?> refreshTokenMethod(String oldRefreshToken) async {
    try {
      Dio refreshDio = Dio(BaseOptions(baseUrl: EndPoints.baseUrl));
      return await refreshDio.post(
        EndPoints.refreshtoken,
        data: {'refresh_token': oldRefreshToken},
      );
    } catch (e) {
      return null;
    }
  }
}
