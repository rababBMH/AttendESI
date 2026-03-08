import 'package:etudiant/core/assets/images.dart';
import 'package:etudiant/core/styling/app_styles.dart';
import 'package:etudiant/features/planning/models/schedule_model.dart';
import 'package:etudiant/features/planning/widget/day_schedule_card.dart';
import 'package:flutter/material.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';

class PlanningScreen extends StatefulWidget {
  final PlanningModel? planning;

  const PlanningScreen({super.key, this.planning});

  @override
  State<PlanningScreen> createState() => _PlanningScreenState();
}

class _PlanningScreenState extends State<PlanningScreen>
    with SingleTickerProviderStateMixin {
  late TabController _tabController;

  @override
  void initState() {
    _tabController = TabController(length: 2, vsync: this);
    super.initState();
  }

  Widget _buildEmptyState() {
    return Center(
      child: Image.asset(Images.emptyState, width: 400.w, height: 300.h),
    );
  }

  @override
  Widget build(BuildContext context) {
    // Test data as fallback
    final PlanningModel testPlanning = PlanningModel(
      normal: [
        DaySchedule(
          day: "Lundi",
          courses: [
            Course(
              name: "Mathématiques",
              time: "08:00-10:00",
              room: "Salle A1",
            ),
            Course(name: "Physique", time: "10:15-12:15", room: "Salle B2"),
          ],
        ),
        DaySchedule(
          day: "Mardi",
          courses: [
            Course(name: "Informatique", time: "09:00-11:00", room: "Salle C3"),
          ],
        ),
      ],
      exam: [
        DaySchedule(
          day: "Lundi",
          courses: [
            Course(
              name: "Mathématiques",
              time: "08:00-10:00",
              room: "Salle A1",
            ),
            Course(name: "Physique", time: "10:15-12:15", room: "Salle B2"),
          ],
        ),
        DaySchedule(
          day: "Mardi",
          courses: [
            Course(name: "Informatique", time: "09:00-11:00", room: "Salle C3"),
          ],
        ),
      ],
      replacement: [
        DaySchedule(
          day: "Lundi",
          courses: [
            Course(
              name: "Mathématiques",
              time: "08:00-10:00",
              room: "Salle A1",
            ),
            Course(name: "Physique", time: "10:15-12:15", room: "Salle B2"),
          ],
        ),
        DaySchedule(
          day: "Mardi",
          courses: [
            Course(name: "Informatique", time: "09:00-11:00", room: "Salle C3"),
          ],
        ),
      ],
    );

    final planning = widget.planning ?? testPlanning;

    // Determine what to show for normal/examen tab
    List<DaySchedule> normalExamSchedule =
        planning.normal != null && planning.normal!.isNotEmpty
        ? planning.normal!
        : (planning.exam != null && planning.exam!.isNotEmpty
              ? planning.exam!
              : []);

    // Determine the label for normal/examen tab
    String normalExamLabel =
        planning.normal != null && planning.normal!.isNotEmpty
        ? "Normal"
        : "Examen";

    // Determine what to show for replacement tab
    List<DaySchedule> replacementSchedule =
        (planning.replacement != null &&
            planning.replacement!.isNotEmpty &&
            (planning.exam == null || planning.exam!.isEmpty))
        ? planning.replacement!
        : [];

    return SafeArea(
      child: Padding(
        padding: EdgeInsets.symmetric(horizontal: 12.w, vertical: 12.h),
        child: Column(
          children: [
            Container(
              decoration: BoxDecoration(
                color: const Color(0xffFAFCFE),
                borderRadius: BorderRadius.circular(12.r),
                boxShadow: [
                  BoxShadow(
                    color: Colors.black.withOpacity(0.2),
                    blurRadius: 4,
                    offset: const Offset(0, 4),
                  ),
                ],
              ),
              child: TabBar(
                labelStyle: AppStyles.black15w700,
                indicatorColor: const Color(0xff0F6BFA),
                indicatorSize: TabBarIndicatorSize.tab,
                controller: _tabController,
                tabs: [
                  Tab(text: normalExamLabel),
                  Tab(text: "Remplacement"),
                ],
              ),
            ),
            Expanded(
              child: TabBarView(
                controller: _tabController,
                children: [
                  /// PAGE NORMAL/EXAMEN
                  normalExamSchedule.isNotEmpty
                      ? ListView.builder(
                          padding: EdgeInsets.all(10),
                          itemCount: normalExamSchedule.length,
                          itemBuilder: (context, index) {
                            return DayScheduleCard(
                              schedule: normalExamSchedule[index],
                            );
                          },
                        )
                      : _buildEmptyState(),

                  /// PAGE REMPLACEMENT
                  replacementSchedule.isNotEmpty
                      ? ListView.builder(
                          padding: EdgeInsets.all(10),
                          itemCount: replacementSchedule.length,
                          itemBuilder: (context, index) {
                            return DayScheduleCard(
                              schedule: replacementSchedule[index],
                            );
                          },
                        )
                      : _buildEmptyState(),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
