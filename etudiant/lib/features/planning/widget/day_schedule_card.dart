import 'package:etudiant/core/styling/app_colors.dart';
import 'package:etudiant/core/styling/app_styles.dart';
import 'package:etudiant/core/widgets/spacing.dart';
import 'package:etudiant/features/planning/models/schedule_model.dart';
import 'package:flutter/material.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';

class DayScheduleCard extends StatefulWidget {
  final DaySchedule schedule;

  const DayScheduleCard({super.key, required this.schedule});

  @override
  State<DayScheduleCard> createState() => _DayScheduleCardState();
}

class _DayScheduleCardState extends State<DayScheduleCard> {
  @override
  Widget build(BuildContext context) {
    return Container(
      margin: const EdgeInsets.symmetric(vertical: 8),
      decoration: BoxDecoration(
        color: AppColors.greyColor,
        borderRadius: BorderRadius.circular(12.r),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          /// HEADER JOUR
          Container(
            width: double.infinity,
            padding: const EdgeInsets.symmetric(vertical: 10, horizontal: 14),
            decoration: const BoxDecoration(
              gradient: LinearGradient(
                colors: [Color(0xFF1351FE), Color(0xFF04AAEF)],
              ),
              borderRadius: BorderRadius.vertical(top: Radius.circular(12)),
            ),
            child: Text(
              widget.schedule.day,
              style: AppStyles.white15w700.copyWith(fontSize: 18.sp),
            ),
          ),

          /// LISTE DES COURS
          Padding(
            padding: const EdgeInsets.all(10),
            child: Column(
              children: List.generate(
                widget.schedule.courses.length,
                (i) => Column(
                  children: [
                    CourseTile(course: widget.schedule.courses[i]),
                    if (i < widget.schedule.courses.length - 1)
                      Divider(color: AppColors.whiteColor, height: 12.h),
                  ],
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class CourseTile extends StatefulWidget {
  final Course course;

  const CourseTile({super.key, required this.course});

  @override
  State<CourseTile> createState() => _CourseTileState();
}

class _CourseTileState extends State<CourseTile> {
  @override
  Widget build(BuildContext context) {
    return Container(
      margin: const EdgeInsets.symmetric(vertical: 6),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          /// INFO COURS
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                /// NOM
                Text(
                  widget.course.name,
                  style: AppStyles.black15w700.copyWith(
                    fontWeight: FontWeight.w500,
                  ),
                ),
                HeightSpace(4),

                /// HEURE + SALLE
                Row(
                  children: [
                    Icon(
                      Icons.access_time,
                      size: 14.sp,
                      color: AppColors.blueColorA,
                    ),
                    WidthSpace(4),
                    Text(
                      "${widget.course.startTime} - ${widget.course.endTime}",
                      style: AppStyles.black12w300,
                    ),
                    WidthSpace(14),
                    Icon(
                      Icons.location_on,
                      size: 14.sp,
                      color: AppColors.blueColorA,
                    ),
                    WidthSpace(4),
                    Text(widget.course.room, style: AppStyles.black12w300),
                  ],
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
