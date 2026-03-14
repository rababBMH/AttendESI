import 'package:admin/core/navigation/router_generator.dart';
import 'package:admin/core/networking/dio_helper.dart';
import 'package:admin/core/utils/secire_storage.dart';
import 'package:admin/features/auth/login/cubit/auth_cubit.dart';
import 'package:admin/features/auth/login/repo/auth_api.dart';
import 'package:admin/features/auth/otp/cubit/otp_cubit.dart';
import 'package:admin/features/auth/otp/repo/otp_api.dart';
import 'package:get_it/get_it.dart';
import 'package:go_router/go_router.dart';

GetIt sl = GetIt.instance;

void setupServiceLocator() {
  sl.registerSingleton<GoRouter>(RouterGenerator.routes);
  sl.registerSingleton<SecureStorage>(SecureStorage());
  sl.registerSingleton<DioHelper>(DioHelper());

  sl.registerLazySingleton<AuthApi>(() => AuthApi(sl<DioHelper>()));
  sl.registerLazySingleton<OtpApi>(() => OtpApi(sl<DioHelper>()));
  /*
  sl.registerLazySingleton<HomeRepo>(() => HomeRepo(sl<DioHelper>()));
  sl.registerLazySingleton<CartRepo>(() => CartRepo(sl<DioHelper>()));
  */
  sl.registerFactory<AuthCubit>(() => AuthCubit(sl()));
  sl.registerFactory<OtpCubit>(() => OtpCubit(sl()));
}
