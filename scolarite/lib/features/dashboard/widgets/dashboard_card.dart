import 'package:flutter/material.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:scolarite/core/styling/app_styles.dart';
import 'package:scolarite/core/widgets/spacing.dart';
import 'package:scolarite/core/assets/images.dart';

class DashboardCards extends StatelessWidget {
  // uniquement les données dynamiques
  final List<Map<String, String>> data;

  const DashboardCards({super.key, required this.data})
    : assert(data.length == 3, "Il doit y avoir exactement 3 cartes");

  @override
  Widget build(BuildContext context) {
    // titres et images fixes
    final List<Map<String, dynamic>> fixedCards = [
      {"title": "Absences  aujourd'hui", "image": Images.bleu},
      {"title": "Justificatifs en attente", "image": Images.vert},
      {"title": "Taux d'absence globale", "image": Images.jaune},
    ];

    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween, // 🔥 plus collé
      children: List.generate(3, (index) {
        final card = fixedCards[index];
        final value = data[index]['value'] ?? '';
        final subtitle = data[index]['subtitle'] ?? '';

        return Container(
          width: 210.w, // 🔥 légèrement réduit
          height: 145.h,
          padding: EdgeInsets.only(left: 14.w, top: 14.h, right: 20.w),
          decoration: BoxDecoration(
            color: Color(0xffEFF3F8),
            border: BoxBorder.all(color: Color(0xff75A9FF)),
            borderRadius: BorderRadius.circular(15.r),
            boxShadow: [
              BoxShadow(
                color: Colors.black.withOpacity(0.2),
                blurRadius: 4,
                offset: Offset(2, 3),
              ),
            ],
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  Flexible(
                    child: Text(
                      card['title'],
                      style: AppStyles.black16wBold,
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                    ),
                  ),
                  Image.asset(
                    card['image'],
                    width: 38.w, // 🔥 plus petit
                    height: 40.h,
                    fit: BoxFit.contain,
                  ),
                ],
              ),
              HeightSpace(8),
              Text(
                value,
                style: AppStyles.black16wBold.copyWith(fontSize: 16.sp),
              ),
              HeightSpace(8),
              Text(subtitle, style: AppStyles.grey13Bold),
            ],
          ),
        );
      }),
    );
  }
}
