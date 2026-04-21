import 'package:admin/core/networking/dio_helper.dart';
import 'package:admin/core/networking/endpoints.dart';
import 'package:admin/features/historique_notification/model/notification_model.dart';
import 'package:dartz/dartz.dart';
import 'package:dio/dio.dart';

class NotificationHistoriqueRepo {
  final DioHelper dioHelper;
  NotificationHistoriqueRepo(this.dioHelper);

  /// GET /admin/notification
  Future<Either<String, List<NotificationModel>>> getNotifications() async {
    try {
      final response = await dioHelper.getrequest(
        endpoints: EndPoints.getAdminNotifications,
      );
      if (response.statusCode == 200) {
        final List data = response.data as List;
        final notifications =
            data.map((e) => NotificationModel.fromJson(e)).toList();
        return Right(notifications);
      }
      return Left("Erreur lors de la récupération des notifications.");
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

  /// PATCH /admin/notification/mark-read/{id}
  Future<Either<String, NotificationDetailModel>> markAsRead(int id) async {
    try {
      final response = await dioHelper.patchrequest(
        endpoints: "${EndPoints.markNotificationRead}/$id",
        data: {},
      );
      if (response.statusCode == 200) {
        final detail = NotificationDetailModel.fromJson(response.data);
        return Right(detail);
      }
      return Left("Erreur lors du marquage de la notification.");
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

  /// POST /admin/notification/envoyer-notification-personnelle
  Future<Either<String, SendNotificationResponseModel>> sendPersonalNotification({
    required String targetAuthId,
    required String titre,
    required String message,
  }) async {
    try {
      final response = await dioHelper.postrequestwhithtoken(
        endpoints: EndPoints.sendPersonalNotification,
        isTemporary: false,
        data: {
          "targetAuthId": targetAuthId,
          "titre": titre,
          "message": message,
        },
      );
      if (response.statusCode == 200 || response.statusCode == 201) {
        final result = SendNotificationResponseModel.fromJson(response.data);
        return Right(result);
      }
      return Left("Erreur lors de l'envoi de la notification.");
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