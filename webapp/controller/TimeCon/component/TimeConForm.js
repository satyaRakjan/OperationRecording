sap.ui.define([], function () {
  var Form = [
    {
      label: "Operation",
      valueID: "OperationText",
      unit: false,
      headerText: false,
    },

    {
      label: "Work Center",
      valueID: "ActWorkCenter",
      unit: false,
      headerText: false,
    },
    {
      label: "No. of Employee (PSP)",
      valueID: "EmpPSP",
      unit: false,
      headerText: false,
    },
    {
      label: "No. of Employee (Outsource)",
      valueID: "EmpOut",
      unit: false,
      headerText: false,
    },
    {
      label: "Date",
      valueID: "ExeStartDate",
      unit: false,
      headerText: "Start Date/Time",
    },
    {
      label: "Time",
      valueID: "ExeStartTime",
      unit: false,
      headerText: "Start Date/Time",
    },
    {
      label: "Date",
      valueID: "ExeEndDate",
      unit: false,
      headerText: "Finished Date/Time",
    },
    {
      label: "Time",
      valueID: "ExeEndTime",
      unit: false,
      headerText: "Finished Date/Time",
    },
    {
      label: "Break Time",
      valueID: "BreakTime",
      unit: true,
      headerText: "Finished Date/Time",
    },
    {
      label: "Total Processing Time",
      valueID: "Total",
      unit: true,
      headerText: "Finished Date/Time",
    },
    {
      label: "Remark",
      valueID: "Remark",
      unit: false,
      headerText: "Finished Date/Time",
    },
  ];

  return {
    findFormName: function () {
      return Form;
    },
  };
});
