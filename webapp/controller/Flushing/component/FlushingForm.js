sap.ui.define([], function () {
  var Form = [
    {
      label: "Item No",
      valueID: "ItemNo",
      unit: false,
      header: false,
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
  ];

  return {
    findFormName: function () {
      return Form;
    },
  };
});
