import 'package:etudiant/core/navigation/router_generator.dart';
import 'package:etudiant/features/justificatifs/cubit/update_cubit.dart';
import 'package:etudiant/features/notifications/cubit/notification_cubit.dart';
import 'package:etudiant/features/notifications/repo/notification_repo.dart';
import 'package:etudiant/features/settings/repo/change_password_api.dart';
import 'package:etudiant/features/settings/repo/contact_admin_api.dart';
import 'package:etudiant/features/settings/repo/logout_api.dart';
import 'package:get_it/get_it.dart';
import 'package:etudiant/core/networking/dio_helper.dart';
import 'package:etudiant/core/utils/secure_storage.dart';
import 'package:etudiant/features/auth/login/cubit/auth_cubit.dart';
import 'package:etudiant/features/auth/login/repo/auth_api.dart';
import 'package:etudiant/features/auth/otp/cubit/otp_cubit.dart';
import 'package:etudiant/features/auth/otp/repo/otp_api.dart';
import 'package:etudiant/features/home/cubit/profile_cubit.dart';
import 'package:etudiant/features/home/repo/profile_api.dart';
import 'package:etudiant/features/justificatifs/cubit/justificatifs_cubit.dart';
import 'package:etudiant/features/justificatifs/cubit/soumettre_cubit.dart';
import 'package:etudiant/features/justificatifs/repo/justificatis_repo.dart';
import 'package:etudiant/features/settings/cubit/change_password_cubit.dart';
import 'package:etudiant/features/settings/cubit/contact_admin_cubit.dart';
import 'package:etudiant/features/settings/cubit/logout_cubit.dart';
import 'package:go_router/go_router.dart';

final sl = GetIt.instance;

Future<void> setupServiceLocator() async {
  sl.registerSingleton<GoRouter>(RouterGenerator.routes);
  sl.registerSingleton<SecureStorage>(SecureStorage());
  sl.registerSingleton<DioHelper>(DioHelper());

  sl.registerLazySingleton<AuthApi>(() => AuthApi(sl<DioHelper>()));
  sl.registerLazySingleton<OtpApi>(() => OtpApi(sl<DioHelper>()));
  sl.registerLazySingleton<ProfileApi>(() => ProfileApi(sl<DioHelper>()));
  sl.registerLazySingleton<ProfileCubit>(() => ProfileCubit(sl<ProfileApi>()));
  sl.registerLazySingleton<ChangePasswordApi>(
    () => ChangePasswordApi(sl<DioHelper>()),
  );
  sl.registerLazySingleton<ContactAdminApi>(
    () => ContactAdminApi(sl<DioHelper>()),
  );
  sl.registerLazySingleton<LogoutApi>(() => LogoutApi(sl<DioHelper>()));
  sl.registerLazySingleton<NotificationRepo>(
    () => NotificationRepo(sl<DioHelper>()),
  );
  sl.registerLazySingleton<JustificatifsRepo>(
    () => JustificatifsRepo(sl<DioHelper>()),
  );

  sl.registerFactory<AuthCubit>(() => AuthCubit(sl()));
  sl.registerFactory<OtpCubit>(() => OtpCubit(sl()));

  sl.registerFactory<JustificatifsCubit>(() => JustificatifsCubit(sl()));
  sl.registerFactory<SoumettreCubit>(() => SoumettreCubit(sl()));
  sl.registerFactory<ChangePasswordCubit>(() => ChangePasswordCubit(sl()));
  sl.registerFactory<ContactAdminCubit>(() => ContactAdminCubit(sl()));
  sl.registerFactory<LogoutCubit>(() => LogoutCubit(sl()));
  sl.registerFactory<UpdateCubit>(() => UpdateCubit(sl()));
  sl.registerFactory<NotificationsCubit>(() => NotificationsCubit(sl()));
}
