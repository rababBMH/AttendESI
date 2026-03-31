import 'package:animated_snack_bar/animated_snack_bar.dart';
import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:scolarite/core/assets/images.dart';
import 'package:scolarite/core/styling/app_styles.dart';
import 'package:scolarite/core/utils/snack_bar.dart';
import 'package:scolarite/core/widgets/spacing.dart';
import 'package:scolarite/features/profile/cubit/profile_cubit.dart';
import 'package:scolarite/features/profile/cubit/profile_state.dart';

class ProfileScreen extends StatelessWidget {
  const ProfileScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Stack(
        children: [
          Positioned.fill(child: Image.asset(Images.group, fit: BoxFit.fill)),
          Padding(
            padding: EdgeInsets.symmetric(horizontal: 30.w, vertical: 26.h),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text("Profil", style: AppStyles.blueBBw800),
                HeightSpace(150),

                BlocBuilder<ProfileCubit, ProfileState>(
                  builder: (context, state) {
                    /// 🔄 LOADING
                    if (state is ProfileLoadingState) {
                      return const Center(
                        child: CircularProgressIndicator(
                          color: Color(0xff6095E8),
                        ),
                      );
                    }

                    /// ❌ ERROR
                    if (state is ProfileErrorState) {
                      ShowSnackBar.showAnimatedSnackDialog(
                        context: context,
                        message: state.error,
                        type: AnimatedSnackBarType.error,
                      );
                      return const SizedBox(width: double.infinity);
                    }

                    /// ✅ SUCCESS
                    if (state is ProfileSuccessState) {
                      final profile = state.profile;

                      return Center(
                        child: Container(
                          width: 480.w,
                          height: 590.h,
                          decoration: BoxDecoration(
                            color: const Color(0xffDCECFF),
                            border: Border.all(color: const Color(0xff1351FE)),
                            borderRadius: BorderRadius.circular(26.r),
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
                                      Images.profil2,
                                      fit: BoxFit.cover,
                                    ),
                                  ),
                                ),
                              ),

                              HeightSpace(20),

                              /// NOM
                              Text(
                                profile.nom_complet ?? '',
                                style: AppStyles.blueDBw800.copyWith(
                                  fontSize: 21.sp,
                                ),
                              ),

                              HeightSpace(40),

                              /// ROLE
                              Container(
                                height: 50.h,
                                width: 400.w,
                                decoration: BoxDecoration(
                                  border: Border.all(
                                    color: const Color(0xff123A7A),
                                  ),
                                  borderRadius: BorderRadius.circular(17.r),
                                ),
                                alignment: Alignment.center,
                                child: Text(
                                  profile.role ?? '',
                                  style: AppStyles.black45Bold,
                                ),
                              ),

                              HeightSpace(40),

                              /// ETABLISSEMENT
                              Text(
                                profile.etablissement ??
                                    "École Superieure d'Informatique – ESI",
                                style: AppStyles.black45Bold,
                              ),

                              HeightSpace(40),

                              /// STATUT
                              Container(
                                height: 40.h,
                                width: 100.w,
                                decoration: BoxDecoration(
                                  borderRadius: BorderRadius.circular(15.r),
                                  color: const Color(0xff95CD9B),
                                ),
                                child: Center(
                                  child: Text(
                                    profile.statut ?? '',
                                    style: AppStyles.black45Bold.copyWith(
                                      color: const Color(0xff075C0E),
                                    ),
                                  ),
                                ),
                              ),
                            ],
                          ),
                        ),
                      );
                    }

                    return const SizedBox();
                  },
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
