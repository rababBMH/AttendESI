import 'package:dio/dio.dart';
import 'package:go_router/go_router.dart';
import 'package:pretty_dio_logger/pretty_dio_logger.dart';
import 'package:etudiant/core/navigation/app_routes.dart';
import 'package:etudiant/core/networking/endpoints.dart';
import 'package:etudiant/core/utils/secire_storage.dart';
import 'package:etudiant/core/utils/service_locator.dart';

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
          bool isTemporary = e.requestOptions.extra['isTemporary'] ?? false;
          bool needsToken = e.requestOptions.extra['needsToken'] ?? true;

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
          extra: {
            'isTemporary': isTemporary,
            'needsToken': true,
            'isRetry': false,
          },
        ),
      );
    } catch (e) {
      rethrow;
    }
  }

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
          extra: {'needsToken': false},
        ),
      );
    } catch (e) {
      rethrow;
    }
  }

  Future<Response> getrequest({
    required String endpoints,
    required String token,
    required bool isTemporary,
  }) async {
    try {
      return await dio!.get(
        endpoints,
        options: Options(
          headers: {
            'Authorization': 'Bearer $token',
            'Content-Type': 'application/json',
            'Accept': 'application/json',
          },
          extra: {
            'isTemporary': isTemporary,
            'needsToken': true,
            'isRetry': false,
          },
        ),
      );
    } catch (e) {
      rethrow;
    }
  }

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
