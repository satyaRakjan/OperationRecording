sap.ui.define([], function () {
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
      label: "Stroage Location",
      valueID: "Location",
      unit: "StorageUnit",
      headerText: false,
    },
    {
      label: "Batch No",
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
