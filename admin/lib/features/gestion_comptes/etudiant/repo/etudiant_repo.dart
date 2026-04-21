import 'package:admin/core/networking/dio_helper.dart';
import 'package:admin/core/networking/endpoints.dart';
import 'package:admin/features/gestion_comptes/etudiant/models/etudiant_model.dart';
import 'package:dartz/dartz.dart';
import 'package:dio/dio.dart';

class EtudiantRepo {
  final DioHelper dioHelper;
  EtudiantRepo(this.dioHelper);

  Future<Either<String, List<EtudiantModel>>> getEtudiants() async {
    try {
      final response = await dioHelper.getrequest(
        endpoints: EndPoints.listeetudiant,
      );

      final List<dynamic> jsonList = response.data as List<dynamic>;
      final etudiants = jsonList
          .map((json) => EtudiantModel.fromJson(json as Map<String, dynamic>))
          .toList();

      return Right(etudiants);
    } on DioException catch (e) {
      final serverMessage =
          e.response?.data['message'] ?? "Problème de connexion au serveur";
      return Left(serverMessage);
    } catch (e) {
      return Left("Une erreur inattendue est survenue");
    }
  }
}
