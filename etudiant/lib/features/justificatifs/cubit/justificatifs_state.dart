import 'package:etudiant/features/justificatifs/models/justification.dart';

abstract class JustificationState {}

class InitialState extends JustificationState {}

class LoadingState extends JustificationState {}

class LoadedState extends JustificationState {
  final List<Justification> products;
  LoadedState(this.products);
}

class ErrorState extends JustificationState {
  final String error;
  ErrorState(this.error);
}
