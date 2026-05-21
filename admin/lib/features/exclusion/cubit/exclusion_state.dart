
import 'package:admin/features/exclusion/model/exclusion_table_model.dart';

abstract class ExclusionState {}

class ExclusionInitial extends ExclusionState {}

class ExclusionLoading extends ExclusionState {}

class ExclusionLoaded extends ExclusionState {
  final List<EtudiantEnAlerteModel> etudiants;
  final List<EtudiantEnAlerteModel> filtered;

  ExclusionLoaded({
    required this.etudiants,
    List<EtudiantEnAlerteModel>? filtered,
  }) : filtered = filtered ?? etudiants;
}

class ExclusionError extends ExclusionState {
  final String message;
  ExclusionError(this.message);
}