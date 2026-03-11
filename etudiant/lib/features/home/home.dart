import 'package:etudiant/core/styling/app_styles.dart';
import 'package:etudiant/core/utils/service_locator.dart';
import 'package:etudiant/core/widgets/spacing.dart';
import 'package:etudiant/features/home/widgets/header_card.dart';
import 'package:etudiant/features/home/widgets/absence_grid.dart';
import 'package:etudiant/features/home/widgets/legend_card.dart';
import 'package:etudiant/features/profile/cubit/profile_cubit.dart';
import 'package:etudiant/features/profile/cubit/profile_state.dart';
import 'package:etudiant/features/profile/models/profile_model.dart';
import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:intl/intl.dart';

class Home extends StatefulWidget {
  final ProfileModel? profile;

  const Home({super.key, this.profile});

  @override
  State<Home> createState() => _HomeState();
}

class _HomeState extends State<Home> {
  String? userName;
  String? userPrenom;
  String? userGroup;
  String? photoUrl;
  ProfileModel? _profile;
  bool _isLoading = true;

  final List<Map<String, dynamic>> absenceModules = [
    {"module": "SE 1", "justified": 10.0, "unjustified": 10.0},
    {"module": "BDD", "justified": 40.0, "unjustified": 40.0},
    {"module": "RES 1", "justified": 40.0, "unjustified": 0.0},
    {"module": "RO", "justified": 80.0, "unjustified": 20.0},
    {"module": "IGL", "justified": 40.0, "unjustified": 20.0},
    {"module": "THL", "justified": 0.0, "unjustified": 40.0},
  ];

  @override
  void didUpdateWidget(Home oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (widget.profile != null) {
      userName = widget.profile!.nom;
      userPrenom = widget.profile!.prenom;
      userGroup = widget.profile!.groupe.toString().padLeft(2, '0');
      photoUrl = widget.profile!.photoUrl;
    }
  }

  void _updateProfile(ProfileModel profile) {
    setState(() {
      userName = profile.nom;
      userPrenom = profile.prenom;
      userGroup = profile.groupe.toString().padLeft(2, '0');
      photoUrl = profile.photoUrl;
      _profile = profile;
    });
  }

  Future<void> _loadProfile(ProfileCubit profileCubit) async {
    // Check if there's a cached profile first
    final cachedProfileJson = await profileCubit.getCachedProfile();
    if (cachedProfileJson != null) {
      // Use cached profile - no loading state needed
      setState(() {
        userName = cachedProfileJson.nom;
        userPrenom = cachedProfileJson.prenom;
        userGroup = cachedProfileJson.groupe.toString().padLeft(2, '0');
        photoUrl = cachedProfileJson.photoUrl;
        _profile = cachedProfileJson;
        _isLoading = false;
      });
    } else {
      // No cache - fetch from API (will show shimmer)
      await profileCubit.getProfile();
    }
  }

  @override
  Widget build(BuildContext context) {
    if (widget.profile != null) {
      userName = widget.profile!.nom;
      userPrenom = widget.profile!.prenom;
      userGroup = widget.profile!.groupe.toString().padLeft(2, '0');
      photoUrl = widget.profile!.photoUrl;
    }

    return BlocProvider(
      create: (context) {
        final cubit = sl<ProfileCubit>();
        _loadProfile(cubit);
        return cubit;
      },
      child: BlocListener<ProfileCubit, ProfileState>(
        listener: (context, state) {
          if (state is ProfileSuccessState) {
            _updateProfile(state.profile);
            setState(() {
              _isLoading = false;
            });
          }
          if (state is ProfileLoadingState) {
            setState(() {
              _isLoading = true;
            });
          }
        },
        child: SafeArea(
          child: Padding(
            padding: EdgeInsets.symmetric(horizontal: 12.w, vertical: 12.h),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                HeaderCard(
                  userName: userName,
                  userPrenom: userPrenom,
                  userGroup: userGroup,
                  photoUrl: photoUrl,
                  profile: _profile,
                  isLoading: _isLoading,
                ),
                HeightSpace(10),
                Expanded(
                  child: ListView(
                    children: [
                      const DateBox(),
                      HeightSpace(26),
                      Text(
                        "Taux d'absence par module:",
                        style: AppStyles.black15w700.copyWith(
                          color: const Color(0xFF454545),
                        ),
                      ),
                      HeightSpace(40),
                      AbsenceGrid(modules: absenceModules),
                      HeightSpace(40),
                      const Align(
                        alignment: Alignment.centerRight,
                        child: LegendCard(),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class DateBox extends StatelessWidget {
  const DateBox({super.key});

  String getFormattedDate() {
    final now = DateTime.now();
    final formatter = DateFormat('EEEE, dd MMMM', 'fr_FR');
    String date = formatter.format(now);

    return date
        .split(' ')
        .map((word) => word[0].toUpperCase() + word.substring(1))
        .join(' ');
  }

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: const Color(0xffF2F7FC),
        borderRadius: BorderRadius.circular(12.r),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.1),
            blurRadius: 4,
            offset: const Offset(0, 2),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            "Aujourd'hui:",
            style: AppStyles.blueA20w700.copyWith(
              color: const Color(0xFF454545),
              fontWeight: FontWeight.w600,
            ),
          ),
          const HeightSpace(3),
          Text(getFormattedDate(), style: AppStyles().gradientTextStyle),
        ],
      ),
    );
  }
}
