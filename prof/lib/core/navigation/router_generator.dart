import 'package:go_router/go_router.dart';
import 'package:prof/core/navigation/app_routes.dart';
import 'package:prof/features/auth/login.dart';

class RouterGenerator {
  static GoRouter routes = GoRouter(
    routes: [
      // GoRoute(
      // path: AppRoutes.login,
      // name: AppRoutes.login,
      //builder: (context, state) {
      //  return BlocProvider(
      //  create: (context) => sl<AuthCubit>(),
      //  child: const Login(),
      // );
      //  },
      // ),

      //if u want to add a transition affect to alll the pages u need to add this code in the main.dart
      //theme: ThemeData(
      // pageTransitionsTheme: const PageTransitionsTheme(
      //  builders: {
      //   TargetPlatform.android: GoTransitions.fadeUpwards,
      //  TargetPlatform.iOS: GoTransitions.cupertino,
      // TargetPlatform.macOS: GoTransitions.cupertino,
      //},
      // ),
      GoRoute(
        path: AppRoutes.login,
        name: AppRoutes.login,
        builder: (context, state) => Login(),
      ),
    ],
    initialLocation: AppRoutes.login,
  );
}
