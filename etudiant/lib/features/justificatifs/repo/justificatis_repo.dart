import 'package:dartz/dartz.dart';
import 'package:dio/dio.dart';
import 'package:etudiant/core/networking/dio_helper.dart';
import 'package:etudiant/core/networking/endpoints.dart';

import 'package:etudiant/features/justificatifs/models/justification.dart';

class JustificatifsRepo {
  final DioHelper dio;
  JustificatifsRepo(this.dio);
  Future<Either<String, List<Justification>>> getProducts() async {
    try {
      final response = await dio.getrequest(
        endpoints: EndPoints.getjustificatif,
      );
      if (response.statusCode == 200) {
        final List<Justification> justification = Justification.fromList(
          response.data,
        );
        return Right(justification);
      }
      return Left("Unexpected status: ${response.statusCode}");
    } on DioException catch (e) {
      final serverMessage =
          e.response?.data['message'] ?? "probleme de connexion de serveur";
      return Left(serverMessage);
    } catch (e) {
      return Left("Une erreur inattendue est survenue");
    }
  }
}
