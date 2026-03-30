import 'dart:io';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:open_file/open_file.dart';
import 'package:path_provider/path_provider.dart';
import 'package:permission_handler/permission_handler.dart';
import 'package:prof/features/etudiant/cubit/liste_etudiant_state.dart';
import 'package:prof/features/etudiant/module/student_model.dart';
import 'package:prof/features/etudiant/repo/marquer_absence_api.dart';

class ListeEtudiantCubit extends Cubit<ListeEtudiantState> {
  final MarquerAbsenceApi api;

  // This holds our data regardless of the current 'status' state
  List<StudentModel> cachedStudents = [];

  ListeEtudiantCubit(this.api) : super(ListeEtudiantInitial());

  Future<void> getEtudiantsaveccompteurs({
    required String niveau,
    required String specialite,
    required String groupe,
    required String matiereId,
  }) async {
    emit(ListeEtudiantLoading());
    final result = await api.fetchListeEtudiantsavecCmpteurs(
      niveau: niveau,
      specialite: specialite,
      groupe: groupe,
      matiereId: matiereId,
    );
    result.fold((left) => emit(ListeEtudiantError(left)), (right) {
      cachedStudents = right; // Save data to cache
      emit(ListeEtudiantLoaded(right));
    });
  }

  Future<void> exportToExcel({
    required String niveau,
    required String specialite,
    required String groupe,
    required String matiereId,
  }) async {
    emit(ExportLoading());

    final result = await api.exportExcel(
      niveau: niveau,
      specialite: specialite,
      groupe: groupe,
      matiereId: matiereId,
    );

    await result.fold((left) async => emit(ExportError(left)), (bytes) async {
      try {
        if (Platform.isAndroid) {
          await Permission.storage.request();
        }

        Directory? dir = Platform.isAndroid
            ? Directory("/storage/emulated/0/Download")
            : await getApplicationDocumentsDirectory();

        final String fileName = 'liste_${niveau}_${specialite}_G${groupe}.xlsx';
        final File file = File('${dir!.path}/$fileName');

        await file.writeAsBytes(bytes);
        await OpenFile.open(file.path);

        emit(ExportSuccess(file.path));
      } catch (e) {
        emit(ExportError("Erreur de sauvegarde: $e"));
      }
    });
  }
}
