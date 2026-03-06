import 'package:dartz/dartz.dart';
import 'package:prof/core/networking/dio_helper.dart';
import 'package:prof/core/networking/endpoints.dart';
import 'package:prof/core/utils/secire_storage.dart';
import 'package:prof/core/utils/service_locator.dart';
import 'package:prof/features/auth/login/models/auth_tokens.dart';

//so to resume everything in dio methodes post,or get we throw te errors to the function that use it and after that we handle dio exeption the error, coming from servers ....
//we do this when we have either and we want to show  the errors
class AuthApi {
  final DioHelper dioHelper;
  AuthApi(this.dioHelper);
  Future<Either<String, String>> login({
    required String email,
    required String password,
  }) async {
    int staticcode = 0;
    try {
      final response = await dioHelper.postrequest(
        endpoints: EndPoints.login,
        data: {"email": email, "password": password},
      );
      staticcode = response.statusCode!;
      if (staticcode == 200 || staticcode == 201) {
        final loginToken = AuthTokens.fromJson(response.data);
        await sl<SecureStorage>().setAccessToken(loginToken.accessToken);
        await sl<SecureStorage>().setRefreshToken(loginToken.refreshToken);
        return Right("Connexion réussie !");
      } else {
        final errorMessage =
            response.data['message'] ??
            "Une erreur s'est produite. Veuillez patienter et réessayer";
        return Left(errorMessage);
      }
    } catch (error) {
      return Left("Une erreur s'est produite. Veuillez patienter et réessayer");
    }
  }
}
