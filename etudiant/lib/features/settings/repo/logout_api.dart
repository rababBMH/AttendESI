import 'package:dartz/dartz.dart';
import 'package:dio/dio.dart';
import 'package:etudiant/core/networking/dio_helper.dart';
import 'package:etudiant/core/utils/service_locator.dart';
import 'package:etudiant/core/utils/secure_storage.dart';

class LogoutApi {
  final DioHelper dioHelper;
  LogoutApi(this.dioHelper);

  Future<Either<String, String>> logout() async {
    try {
      final token = await sl<SecureStorage>().getaccessToken();
      if (token == null || token.isEmpty) {
        return Left("Vous devez être connecté pour vous déconnecter");
      }

      final response = await dioHelper.postrequestwhithtoken(
        endpoints: '/authStudent/logOut',
        data: {},
        isTemporary: false,
      );

      if ((response.statusCode == 200 || response.statusCode == 201) &&
          response.data['message'] == 'Déconnexion réussie') {
        return Right('Déconnexion réussie');
      }
      return Left("Échec de la déconnexion serveur");
    } on DioException catch (e) {
      if (e.response?.statusCode == 401) {
        return Left("Session expirée. Déconnexion automatique");
      }
      final serverMessage =
          e.response?.data['message'] ?? "Problème de connexion au serveur";
      return Left(serverMessage);
    } catch (e) {
      return Left("Une erreur inattendue est survenue");
    }
  }
}
