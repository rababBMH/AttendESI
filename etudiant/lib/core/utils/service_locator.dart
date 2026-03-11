import 'package:etudiant/features/justificatifs/cubit/justificatifs_cubit.dart';
import 'package:etudiant/features/justificatifs/cubit/soumettre_cubit.dart';
import 'package:etudiant/features/justificatifs/repo/justificatis_repo.dart';
import 'package:get_it/get_it.dart';
import 'package:go_router/go_router.dart';
import 'package:etudiant/core/navigation/router_generator.dart';
import 'package:etudiant/core/networking/dio_helper.dart';
import 'package:etudiant/core/utils/secire_storage.dart';
import 'package:etudiant/features/auth/login/cubit/auth_cubit.dart';
import 'package:etudiant/features/auth/login/repo/auth_api.dart';
import 'package:etudiant/features/auth/otp/cubit/otp_cubit.dart';
import 'package:etudiant/features/auth/otp/repo/otp_api.dart';

GetIt sl = GetIt.instance;

void setupServiceLocator() {
  sl.registerSingleton<GoRouter>(RouterGenerator.routes);
  sl.registerSingleton<SecureStorage>(SecureStorage());
  sl.registerSingleton<DioHelper>(DioHelper());

  sl.registerLazySingleton<AuthApi>(() => AuthApi(sl<DioHelper>()));
  sl.registerLazySingleton<OtpApi>(() => OtpApi(sl<DioHelper>()));

  sl.registerLazySingleton<JustificatifsRepo>(
    () => JustificatifsRepo(sl<DioHelper>()),
  );
  //sl.registerLazySingleton<CartRepo>(() => CartRepo(sl<DioHelper>()));
  sl.registerFactory<AuthCubit>(() => AuthCubit(sl()));
  sl.registerFactory<OtpCubit>(() => OtpCubit(sl()));
  sl.registerFactory<JustificatifsCubit>(() => JustificatifsCubit(sl()));
  sl.registerFactory<SoumettreCubit>(() => SoumettreCubit(sl()));
}
