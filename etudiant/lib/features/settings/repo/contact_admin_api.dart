import 'package:dartz/dartz.dart';
import 'package:dio/dio.dart';
import 'package:etudiant/core/networking/dio_helper.dart';
import 'package:etudiant/core/networking/endpoints.dart';
import 'package:etudiant/core/utils/secure_storage.dart';
import 'package:etudiant/core/utils/service_locator.dart';

class ContactAdminApi {
  final DioHelper dioHelper;
  ContactAdminApi(this.dioHelper);

  Future<Either<String, String>> sendMessage({
    required String sujet,
    required String description,
  }) async {
    try {
      final token = await sl<SecureStorage>().getaccessToken();

      if (token == null || token.isEmpty) {
        return Left("Vous devez être connecté pour contacter l'admin");
      }

      
      final payload = {"subject": sujet, "message": description};

      final response = await dioHelper.postrequestwhithtoken(
        endpoints: EndPoints.contactAdmin,
        data: payload,
        isTemporary: false,
      );

      if (response.statusCode == 200 || response.statusCode == 201) {
        return Right(
          response.data['message'] ?? "Demande envoyée avec succès.",
        );
      }
      return Left("Serveur temporairement indisponible. Réessayez plus tard.");
    } on DioException catch (e) {
      if (e.response?.statusCode == 401) {
        return Left("Session expirée. Veuillez vous reconnecter");
      }


      String errorMsg = "Serveur temporairement indisponible";
      if (e.response?.data != null) {
        if (e.response!.data is Map) {
          errorMsg =
              e.response!.data['message'] ??
              e.response!.data['error'] ??
              e.response!.data['detail'] ??
              errorMsg;
        } else {
          errorMsg = e.response!.data.toString();
        }
      } else if (e.message != null) {
        errorMsg = e.message!;
      }
      return Left(errorMsg);
    } catch (e) {
      return Left("Erreur inattendue: $e");
    }
  }
}
