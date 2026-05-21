abstract class DesarchiveState {}

class DesarcheiveEtudiantInitial extends DesarchiveState {}

class DesarcheiveEtudiantLoading extends DesarchiveState {}

class DesarcheiveEtudiantSuccess extends DesarchiveState {}

class DesarcheiveEtudiantError extends DesarchiveState {
  final String message;
  DesarcheiveEtudiantError(this.message);
}
