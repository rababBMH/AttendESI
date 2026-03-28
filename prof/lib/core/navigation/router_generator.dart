import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:go_router/go_router.dart';
import 'package:prof/core/navigation/app_routes.dart';
import 'package:prof/core/utils/service_locator.dart';
import 'package:prof/features/auth/login/cubit/auth_cubit.dart';
import 'package:prof/features/auth/login/login.dart';
import 'package:prof/features/auth/otp/cubit/otp_cubit.dart';
import 'package:prof/features/auth/otp/forget_password.dart';
import 'package:prof/features/auth/otp/otp_code.dart';
import 'package:prof/features/auth/otp/reset_password.dart';
import 'package:prof/features/etudiant/marquer_absence/cubit/groupe_cubit.dart';
import 'package:prof/features/etudiant/marquer_absence/cubit/module_cubit.dart';
import 'package:prof/features/etudiant/marquer_absence/cubit/niveau_cubit.dart';
import 'package:prof/features/etudiant/marquer_absence/cubit/specialite_cubit.dart';
import 'package:prof/features/etudiant/marquer_absence/liste_etudiant.dart';
import 'package:prof/features/etudiant/marquer_absence/marquer_absence1.dart';
import 'package:prof/features/etudiant/marquer_absence/marquer_absence2.dart';
import 'package:prof/features/etudiant/marquer_absence/marquer_absence3.dart';
import 'package:prof/features/home/profile_screen.dart';
import 'package:prof/features/main_screen/main_screen.dart';
import 'package:prof/features/notifications/cubit/notification_cubit.dart';
import 'package:prof/features/notifications/notification_details.dart';
import 'package:prof/features/notifications/notifications.dart';
import 'package:prof/features/settings/change_password.dart';
import 'package:prof/features/settings/contact_admin.dart';
import 'package:prof/features/settings/cubit/change_password_cubit.dart';
import 'package:prof/features/settings/cubit/contact_admin_cubit.dart';
import 'package:prof/features/splashscreen/splashscreen.dart';

class RouterGenerator {
  static GoRouter routes = GoRouter(
    routes: [
      //if u want to add a transition affect to alll the pages u need to add this code in the main.dart
      //theme: ThemeData(
      // pageTransitionsTheme: const PageTransitionsTheme(
      //  builders: {
      //   TargetPlatform.android: GoTransitions.fadeUpwards,
      //  TargetPlatform.iOS: GoTransitions.cupertino,
      //  TargetPlatform.macOS: GoTransitions.cupertino,
      // },
      // ),
      GoRoute(
        path: AppRoutes.login,
        name: AppRoutes.login,
        builder: (context, state) {
          return BlocProvider(
            create: (context) => sl<AuthCubit>(),
            child: const Login(),
          );
        },
      ),

      GoRoute(
        path: AppRoutes.forgetpassword,
        name: AppRoutes.forgetpassword,
        builder: (context, state) {
          return BlocProvider(
            create: (context) => sl<OtpCubit>(),
            child: const ForgetPassword(),
          );
        },
      ),

      GoRoute(
        path: AppRoutes.splashscreen,
        name: AppRoutes.splashscreen,
        builder: (context, state) => SplashScreen(),
      ),

      GoRoute(
        path: AppRoutes.notificationdetails,
        name: AppRoutes.notificationdetails,
        builder: (context, state) {
          final args = state.extra as Map<String, dynamic>;

          return NotificationDetails(
            title: args['title'] ?? "Sans titre",
            from: args['from'] ?? "Inconnu",
            to: args['to'] ?? "N/A",
            date: args['date'] ?? "",
            message: args['message'] ?? "",
          );
        },
      ),
      GoRoute(
        path: AppRoutes.otpcode,
        name: AppRoutes.otpcode,
        builder: (context, state) {
          final email = state.extra as String? ?? '';

          return BlocProvider(
            create: (context) => sl<OtpCubit>(),
            child: OtpCode(email: email),
          );
        },
      ),
      GoRoute(
        path: AppRoutes.resetpassword,
        name: AppRoutes.resetpassword,
        builder: (context, state) {
          final email = state.uri.queryParameters['email'] ?? '';
          final otp = state.uri.queryParameters['otp'] ?? '';
          return BlocProvider(
            create: (context) => sl<OtpCubit>(),
            child: ResetPassword(email: email, otp: otp),
          );
        },
      ),

      GoRoute(
        path: AppRoutes.mainScreen,
        name: AppRoutes.mainScreen,
        builder: (context, state) => MainScreen(),
      ),
      GoRoute(
        path: AppRoutes.marquerabsence1,
        name: AppRoutes.marquerabsence1,
        builder: (context, state) => MultiBlocProvider(
          providers: [
            BlocProvider(create: (context) => sl<NiveauCubit>()),
            BlocProvider(create: (context) => sl<SpecialiteCubit>()),
          ],
          child: MarquerAbsence1(),
        ),
      ),

      GoRoute(
        name: AppRoutes.marquerabsence2,
        path: AppRoutes.marquerabsence2,
        builder: (context, state) {
          final extra = state.extra as Map<String, dynamic>;
          return BlocProvider(
            create: (context) => sl<GroupeCubit>(),

            child: MarquerAbsence2(
              niveau: extra['niveau'],
              specialite: extra['specialite'],
            ),
          );
        },
      ),
      GoRoute(
        name: AppRoutes.marquerabsence3,
        path: AppRoutes.marquerabsence3,
        builder: (context, state) {
          final extra = state.extra as Map<String, dynamic>;
          return BlocProvider(
            create: (context) => sl<ModuleCubit>(),
            child: MarquerAbsence3(
              niveau: extra['niveau'],
              specialite: extra['specialite'],
              groupe: extra['groupe'],
            ),
          );
        },
      ),

      GoRoute(
        path: AppRoutes.listeetudiant,
        name: AppRoutes.listeetudiant,
        builder: (context, state) => ListeEtudiant(),
      ),

      GoRoute(
        path: AppRoutes.profileScreen,
        name: AppRoutes.profileScreen,
        builder: (context, state) {
          final args = state.extra as Map<String, dynamic>;
          return ProfileScreen(
            nom: args['nom'],
            prenom: args['prenom'],

            willayaNaiss: args['willayaNaiss'],
            dateNaissance: args['dateNaissance'],
            description: args['description'],
          );
        },
      ),
      GoRoute(
        path: AppRoutes.notification,
        name: AppRoutes.notification,
        builder: (context, state) => BlocProvider(
          create: (context) => sl<NotificationsCubit>(),
          child: const Notifications(),
        ),
      ),
      GoRoute(
        path: AppRoutes.changePassword,
        name: AppRoutes.changePassword,
        builder: (context, state) => BlocProvider(
          create: (context) => sl<ChangePasswordCubit>(),
          child: const ChangePassword(),
        ),
      ),

      GoRoute(
        path: AppRoutes.contactAdmin,
        name: AppRoutes.contactAdmin,
        builder: (context, state) => BlocProvider(
          create: (context) => sl<ContactAdminCubit>(),
          child: const ContactAdmin(),
        ),
      ),
    ],

    initialLocation: AppRoutes.splashscreen,
  );
}
