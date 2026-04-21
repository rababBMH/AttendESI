import 'package:admin/core/assets/images.dart';
import 'package:admin/core/styling/app_colors.dart';
import 'package:admin/core/styling/app_styles.dart';
import 'package:admin/core/widgets/spacing.dart';
import 'package:admin/features/main_screen/widget/custom_app_bar.dart';
import 'package:admin/features/tableau_board/cubit/profile_cubit.dart';
import 'package:admin/features/tableau_board/cubit/profile_state.dart';
import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';

class ProfilScreen extends StatefulWidget {
  final String adminName;
  const ProfilScreen({super.key, required this.adminName});

  @override
  State<ProfilScreen> createState() => _ProfilScreenState();
}

class _ProfilScreenState extends State<ProfilScreen> {
  @override
  Widget build(BuildContext context) {
    return SafeArea(
      child: Scaffold(
        backgroundColor: AppColors.backgroundColor,
        appBar: CustomAppBar(title: "Profil", showProfileSection: false),
        body: SingleChildScrollView(
          padding: EdgeInsets.symmetric(horizontal: 40.w, vertical: 30.h),
          child: Column(
            children: [
              HeightSpace(100),
              Center(
                child: Container(
                  width: 480.w,
                  height: 590.h,
                  decoration: BoxDecoration(
                    color: AppColors.whiteColor,

                    borderRadius: BorderRadius.circular(25.r),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.center,
                    children: [
                      HeightSpace(70),

                      /// IMAGE
                      Container(
                        decoration: BoxDecoration(
                          shape: BoxShape.circle,
                          boxShadow: [
                            BoxShadow(
                              color: Colors.black.withOpacity(0.2),
                              blurRadius: 2,
                              offset: const Offset(1, 4),
                            ),
                          ],
                        ),
                        child: CircleAvatar(
                          radius: 70.r,
                          backgroundColor: const Color(0xFFEFF3F8),
                          child: ClipOval(
                            child: Image.asset(
                              Images.profile2,
                              fit: BoxFit.contain,
                            ),
                          ),
                        ),
                      ),

                      HeightSpace(20),

                      /// NOM
                      BlocBuilder<ProfileCubit, ProfileState>(
                        builder: (context, state) {
                          if (state is ProfileLoadingState) {
                            return SizedBox(height: 20.h);
                            // ou  shimmer 
                          }

                          if (state is ProfileSuccessState) {
                            return Text(
                              state.profile.nomComplet ?? "Admin",
                              style: AppStyles.blueDBw800,
                            );
                          }

                          if (state is ProfileErrorState) {
                            return const Text("Admin");
                          }

                          return const Text("Admin");
                        },
                      ),

                      HeightSpace(40),

                      /// ROLE
                      Container(
                        height: 50.h,
                        width: 400.w,
                        alignment: Alignment.center,
                        child: Text("Admin", style: AppStyles.black45Bold),
                      ),

                      HeightSpace(10),

                      /// ETABLISSEMENT
                      Text(
                        "École Superieure d'Informatique – ESI",
                        style: AppStyles.black45Bold,
                      ),

                      HeightSpace(60),

                      /// STATUT
                      Container(
                        height: 60.h,
                        width: 200.w,
                        decoration: BoxDecoration(
                          borderRadius: BorderRadius.circular(30.r),
                          gradient: const LinearGradient(
                            colors: [Color(0xFF0F6AFA), Color(0xFF06A1F1)],
                            begin: Alignment.topLeft,
                            end: Alignment.bottomRight,
                          ),
                        ),
                        child: Center(
                          child: Text(
                            "Actif",
                            style: AppStyles.white20w700.copyWith(
                              fontWeight: FontWeight.w100,
                            ),
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              ),

              HeightSpace(100),
            ],
          ),
        ),
      ),
    );
  }
}
