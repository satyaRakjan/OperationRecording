sap.ui.define([], function () {
  //Net Qty
  var GR = [
    {
      label: "Item No",
      valueID: "ItemNo",
      unit: false,
      headerText: false,
    },
    {
      label: "Status",
      valueID: "Status",
      unit: false,
      headerText: false,
    },
    {
      label: "Sloc",
      valueID: "Location",
      unit: "StorageUnit",
      headerText: false,
    },
    {
      label: "Batch",
      valueID: "Batch",
      unit: false,
      headerText: false,
    },
    {
      label: "Requirement Qty",
      valueID: "RequirementQty",
      unit: true,
      headerText: false,
    },
    {
      label: "Receipt Qty",
      valueID: "Qty",
      unit: true,
      headerText: false,
    },
    {
      label: "Qty in Parallel ",
      valueID: "ConvertQty",
      unit: true,
      headerText: false,
    },
    {
      label: "Remark",
      valueID: "ItemText",
      unit: false,
      headerText: false,
    },
  ];
  //Measurement
  var Measurement = [
    {
      label: "Item No",
      valueID: "ItemNo",
      unit: false,
      headerText: false,
    },
    {
      label: "Status",
      valueID: "Status",
      unit: false,
      headerText: false,
    },
    {
      label: "Sloc",
      valueID: "Location",
      unit: "StorageUnit",
      headerText: false,
    },
    {
      label: "Batch",
      valueID: "Batch",
      unit: false,
      headerText: false,
    },
    {
      label: "Requirement Qty",
      valueID: "RequirementQty",
      unit: true,
      headerText: false,
    },
    {
      label: "Dip Before",
      valueID: "DipBefore",
      unit: true,
      headerText: false,
    },
    {
      label: "Dip After",
      valueID: "DipAfter",
      unit: true,
      headerText: false,
    },
    {
      label: "Temp Before",
      valueID: "TempBefore",
      unit: true,
      headerText: false,
    },
    {
      label: "Temp After",
      valueID: "TempAfter",
      unit: true,
      headerText: false,
    },
    {
      label: "Density @15C",
      valueID: "Density",
      unit: false,
      headerText: false,
    },
    {
      label: "Last Batch",
      valueID: "LastBatch",
      unit: false,
      headerText: false,
    },
    {
      label: "Qty Obs",
      valueID: "QtyObs",
      unit: true,
      headerText: false,
    },
    {
      label: "Estimate @15C",
      valueID: "Estimate",
      unit: true,
      headerText: false,
    },
    {
      label: "Loss/Gain Qty",
      valueID: "GainQty",
      unit: true,
      headerText: false,
    },
    {
      label: "Loss/Gain Percent",
      valueID: "GainPercent",
      unit: true,
      headerText: false,
    },
    // {
    //   label: "Receipt Qty",
    //   valueID: "Qty",
    //   unit: true,
    //   headerText: false,
    // },
    {
      label: "Remark",
      valueID: "ItemText",
      unit: false,
      headerText: false,
    },
  ];

  return {
    findFormName: function (MRP) {
      var Form = [];
      if (MRP.includes("F") || MRP.includes("I") || MRP.includes("J")) {
        Form.push({
          form: GR,
        });
      } else if (MRP === "01") {
        Form.push({
          form: GR,
        });
      } else if (MRP === "02") {
        Form.push({
          form: Measurement,
        });
      }
      // switch (MRP) {
      //   case "F20":
      //     Form.push({
      //       form: GR,
      //     });
      //     break;
      // }
      return Form;
    },
  };
});
