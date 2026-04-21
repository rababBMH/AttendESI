import 'package:admin/core/networking/dio_helper.dart';
import 'package:admin/core/networking/endpoints.dart';
import 'package:admin/features/tableau_board/model/profil_model.dart';

import 'package:dartz/dartz.dart';
import 'package:dio/dio.dart';

class ProfilApi {
  final DioHelper dioHelper;
  ProfilApi(this.dioHelper);
   Future<Either<String, ProfilModel>> getProfile() async {
    try {
      final response = await dioHelper.getrequest(
        endpoints: EndPoints.getProfile,
      );
      if (response.statusCode == 200) {
        final profile = ProfilModel.fromJson(response.data);
        return Right(profile);
      }
      return Left("Erreur lors de la récupération du profil.");
    } on DioException catch (e) {
      if (e.response?.statusCode == 401) {
        return Left("Session expirée. Veuillez vous reconnecter.");
      }
      if (e.response?.statusCode == 500) {
        return Left("Erreur serveur. Réessayez plus tard.");
      }
      return Left("Erreur réseau. Vérifiez votre connexion.");
    }
  }

}