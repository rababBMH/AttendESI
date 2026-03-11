import 'package:dartz/dartz.dart';
import 'package:dio/dio.dart';
import 'package:etudiant/core/networking/dio_helper.dart';
import 'package:etudiant/core/networking/endpoints.dart';
import 'package:etudiant/features/profile/models/profile_model.dart';

class ProfileApi {
  final DioHelper dioHelper;
  ProfileApi(this.dioHelper);

  Future<Either<String, ProfileModel>> getProfile() async {
    try {
      final response = await dioHelper.getrequest(
        endpoints: EndPoints.getProfile,
      );

      final profile = ProfileModel.fromJson(response.data);
      return Right(profile);
    } on DioException catch (e) {
      if (e.response?.statusCode == 401) {
        return Left("Session expirée. Veuillez vous reconnecter");
      }
      final serverMessage =
          e.response?.data['message'] ?? "probleme de connexion de serveur";
      return Left(serverMessage);
    } catch (e) {
      return Left("Une erreur inattendue est survenue");
    }
  }
}
