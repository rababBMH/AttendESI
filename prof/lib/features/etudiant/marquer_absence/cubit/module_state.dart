abstract class ModuleState {}

class Moduleinitailstate extends ModuleState {}

class ModuleLoading extends ModuleState {}

class ModuleLoaded extends ModuleState {
  final List<String> modules;
  ModuleLoaded(this.modules);
}

class ModuleError extends ModuleState {
  final String error;
  ModuleError(this.error);
}
