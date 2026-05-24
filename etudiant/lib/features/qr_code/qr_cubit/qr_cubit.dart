import 'package:etudiant/features/qr_code/model/qr_model.dart';
import 'package:etudiant/features/qr_code/qr_cubit/qr_state.dart';
import 'package:etudiant/features/qr_code/repo/qr_repo.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:geolocator/geolocator.dart';

class QrcodeCubit extends Cubit<QrcodeState> {
  final QrcodeRepo repo;

  QrcodeCubit(this.repo) : super(QrcodeInitial());

  Future<void> submitScan(int seanceId) async {
    emit(QrcodeLoading());
    try {
      final position = await _getLocation();

      final model = ScanRequestModel(
        seanceId: seanceId,
        studentLat: position.latitude,
        studentLng: position.longitude,
      );

      final result = await repo.scanQr(model);

      result.fold(
        (error) => emit(QrcodeError(error)),
        (message) => emit(QrcodeSuccess(message)),
      );
    } catch (e) {
      emit(QrcodeError(e.toString().replaceAll("Exception: ", "")));
    }
  }

  Future<Position> _getLocation() async {
    final serviceEnabled = await Geolocator.isLocationServiceEnabled();
    if (!serviceEnabled) {
      throw Exception("Veuillez activer le GPS");
    }

    LocationPermission permission = await Geolocator.checkPermission();
    if (permission == LocationPermission.denied) {
      permission = await Geolocator.requestPermission();
      if (permission == LocationPermission.denied) {
        throw Exception("Permission de localisation refusée");
      }
    }
    if (permission == LocationPermission.deniedForever) {
      throw Exception(
        "Permission refusée définitivement. Activez-la dans les paramètres.",
      );
    }

    return await Geolocator.getCurrentPosition(
      locationSettings: const LocationSettings(accuracy: LocationAccuracy.high),
    );
  }
}
