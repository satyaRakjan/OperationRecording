sap.ui.define([], function () {
  var FormNetQty = [
    {
      label: "Item No",
      valueID: "ItemNo",
      unit: false,
      header: false,
    },
    {
      label: "Status",
      valueID: "Status",
      unit: false,
      headerText: false,
    },
    {
      label: "Material",
      valueID: "Material",
      unit: false,
      header: false,
    },
    {
      label: "Movement",
      valueID: "InOut",
      unit: false,
      header: false,
    },
    {
      label: "Stroage Location",
      valueID: "Location",
      unit: "StorageUnit",
      header: false,
    },
    {
      label: "Batch No",
      valueID: "Batch",
      unit: false,
      header: false,
    },
    {
      label: "Withdrawal Qty",
      valueID: "Qty",
      unit: true,
      header: false,
    },

    {
      label: "Remark",
      valueID: "ItemText",
      unit: false,
      header: false,
    },
    ///addition
  ];

  var FormMassFlow = [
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
      label: "Material",
      valueID: "Material",
      unit: false,
      header: false,
    },
    {
      label: "Movement",
      valueID: "InOut",
      unit: false,
      header: false,
    },
    {
      label: "Sloc",
      valueID: "Location",
      unit: false,
      headerText: false,
    },
    {
      label: "Batch No",
      valueID: "Batch",
      unit: false,
      headerText: false,
    },
    {
      label: "Before Used",
      valueID: "MeterBefore",
      unit: true,
      headerText: false,
    },
    {
      label: "After Used",
      valueID: "MeterAfter",
      unit: true,
      headerText: false,
    },
    {
      label: "Actual Use",
      valueID: "Actual",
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

  var FlushIN = [
    {
      label: "Item No",
      valueID: "ItemNo",
      unit: false,
      header: false,
    },
    {
      label: "Status",
      valueID: "Status",
      unit: false,
      headerText: false,
    },
    {
      label: "Material",
      valueID: "Material",
      unit: false,
      header: false,
    },
    {
      label: "Movement",
      valueID: "InOut",
      unit: false,
      header: false,
    },
    {
      label: "Stroage Location",
      valueID: "Location",
      unit: "StorageUnit",
      header: false,
    },
    {
      label: "Batch No",
      valueID: "Batch",
      unit: false,
      header: false,
    },
    {
      label: "Withdrawal Qty",
      valueID: "Qty",
      unit: true,
      header: false,
    },
    {
      label: "Unit",
      valueID: "Unit",
      unit: true,
      header: false,
    },
    {
      label: "Qty in Parallel",
      valueID: "ConvertQty",
      unit: true,
      header: false,
    },
    {
      label: "Convert Unit",
      valueID: "ConvertUnit",
      unit: true,
      header: false,
    },
    {
      label: "Remark",
      valueID: "ItemText",
      unit: false,
      header: false,
    },
    ///addition
  ];
  return {
    findFormName: function (sType, sScreen) {
      var setform;
      if (sType === false) {
        if (sScreen === "04") {
          setform = FormMassFlow;
        } else if (sScreen === "02") {
          setform = FormNetQty;
        } else {
          setform = FormNetQty;
        }
      } else {
        setform = FlushIN;
      }
      return setform;
    },
  };
});
