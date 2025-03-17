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
      label: "No. of Employee (Internal)",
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
    {
      label: "Fraction",
      valueID: "Fraction",
      unit: false,
      headerText: "Additional Data",
    },
    {
      label: "Product Qty",
      valueID: "ProductQty",
      unit: false,
      headerText: "Additional Data",
    }, {
      label: "Residue Qty",
      valueID: "ResidueQty",
      unit: false,
      headerText: "Additional Data",
    },{
      label: "Solvent Temp",
      valueID: "SolventTemp",
      unit: false,
      headerText: "Additional Data",
    },{
      label: "Lower Vapor Temp",
      valueID: "LowerTemp",
      unit: false,
      headerText: "Additional Data",
    },{
      label: "Upper Vapor Temp",
      valueID: "UpperTemp",
      unit: false,
      headerText: "Additional Data",
    },{
      label: "Pressure",
      valueID: "Pressure",
      unit: false,
      headerText: "Additional Data",
    }

    
  ];

  return {
    findFormName: function () {
      return Form;
    },
  };
});
