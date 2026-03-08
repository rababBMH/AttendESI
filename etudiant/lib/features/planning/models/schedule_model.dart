class Course {
  final String name;
  final String time;
  final String room;

  Course({required this.name, required this.time, required this.room});

  String get startTime => time.split('-')[0];
  String get endTime => time.split('-')[1];
}

class DaySchedule {
  final String day;
  final List<Course> courses;

  DaySchedule({required this.day, required this.courses});
}

class PlanningModel {
  final List<DaySchedule>? normal;
  final List<DaySchedule>? exam;
  final List<DaySchedule>? replacement;

  PlanningModel({this.normal, this.exam, this.replacement});
}
