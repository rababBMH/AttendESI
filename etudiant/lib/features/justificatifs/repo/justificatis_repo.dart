import 'dart:developer';

import 'package:dartz/dartz.dart';
import 'package:etudiant/core/networking/dio_helper.dart';
import 'package:etudiant/core/networking/endpoints.dart';
import 'package:etudiant/core/utils/secire_storage.dart';
import 'package:etudiant/core/utils/service_locator.dart';
import 'package:etudiant/features/justificatifs/models/justification.dart';

class JustificatifsRepo {
  final DioHelper dio;
  JustificatifsRepo(this.dio);
  Future<Either<String, List<Justification>>> getProducts() async {
    try {
      final String? token = await sl<SecureStorage>().getaccessToken();
      final response = await dio.getrequest(
        endpoints: EndPoints.getjustificatif,
        token: token!,
        isTemporary: false,
      );
      if (response.statusCode == 200) {
        final List<Justification> justification = Justification.fromList(
          response.data,
        );
        log(justification.toString());
        return Right(justification);
      } else {
        return Left("something went wrong");
      }
    } catch (error) {
      return Left(error.toString());
    }
  }
}
