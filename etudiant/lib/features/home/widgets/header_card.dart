import 'package:etudiant/core/navigation/app_routes.dart';
import 'package:etudiant/core/styling/app_colors.dart';
import 'package:etudiant/core/styling/app_styles.dart';
import 'package:etudiant/core/widgets/profile.dart';
import 'package:etudiant/core/widgets/spacing.dart';
import 'package:flutter/material.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:go_router/go_router.dart';
import 'package:intl/intl.dart';
import 'package:material_design_icons_flutter/material_design_icons_flutter.dart';

class HeaderCard extends StatefulWidget {
  final String userName;
  final String userPrenom;
  final String userGroup;

  const HeaderCard({
    super.key,
    required this.userName,
    required this.userPrenom,
    required this.userGroup,
  });

  @override
  State<HeaderCard> createState() => _HeaderCardState();
}

class _HeaderCardState extends State<HeaderCard> {
  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        /// USER INFO
        Row(
          children: [
            /// Avatar
            GestureDetector(
              onTap: () {context.pushNamed(AppRoutes.profileScreen);},
              child: ProfileAvatar(width: 50.sp, height: 50.sp),
            ),
            WidthSpace(10),

            /// Name
            Info(
              nom: widget.userName,
              prenom: widget.userPrenom,
              group: widget.userGroup,
            ),
            ///////////////////////////////////////////////////////////////////
            /// Notification
            IconButton(
              icon: Icon(
                MdiIcons.bellBadgeOutline,
                size: 30.sp,
                color: Color(0xff213656),
              ),
              onPressed: () {},
              color: AppColors.blueColorA,
            ),
            ///////////////////////////////////////////////////////////////////
          ],
        ),
        HeightSpace(20),
        DateBox(),
      ],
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
            style: AppStyles.black15w600.copyWith(color: Color(0xFF454545)),
          ),
          HeightSpace(3),
          Text(getFormattedDate(), style: AppStyles().gradientTextStyle),
        ],
      ),
    );
  }
}

class Info extends StatelessWidget {
  final String nom;
  final String prenom;
  final String group;

  const Info({
    super.key,
    required this.group,
    required this.nom,
    required this.prenom,
  });

  @override
  Widget build(BuildContext context) {
    return Expanded(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            "$nom $prenom",
            style: AppStyles.black15w600.copyWith(color: AppColors.blueColorA),
          ),
          Text("Groupe: $group", style: AppStyles.grey10w600),
        ],
      ),
    );
  }
}
