sap.ui.define([], function () {
  var Form = [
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
      headerText: false,
    },
    {
      label: "Total Processing Time",
      valueID: "Total",
      unit: true,
      headerText: false,
    },
  ];

  return {
    findFormName: function () {
      return Form;
    },
  };
});
