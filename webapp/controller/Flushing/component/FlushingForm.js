sap.ui.define([], function () {
  var Form = [
    {
      label: "Item No",
      valueID: "ItemNo",
      unit: false,
      headerText: false,
    },
    {
      label: "Material",
      valueID: "Material",
      unit: false,
      headerText: false,
    },
    {
      label: "Movement",
      valueID: "InOut",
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
      label: "Withdrawal Qty",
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
    findFormName: function () {
      return Form;
    },
  };
});
