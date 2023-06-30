sap.ui.define(["sap/ui/core/mvc/Controller"], function (BaseController) {
  "use strict";

  return BaseController.extend("zppe0021.controller.SubItemDetail", {
    onInit() {
      var viewName = this.getView().getViewName();
      this.setID;
      switch (viewName) {
        case "zppe0021.view.ItemsDetail.DetailGI":
          viewName = "zppe0021.view.Items.GI";
          this.setID = "GI";
          break;
        case "zppe0021.view.ItemsDetail.DetailGR":
          viewName = "zppe0021.view.Items.GR";
          this.setID = "GR";
          break;
        case "zppe0021.view.ItemsDetail.DetailFlushing":
          viewName = "zppe0021.view.Items.Flushing";
          break;
        case "zppe0021.view.ItemsDetail.DetailDamageP":
          viewName = "zppe0021.view.Items.DamageP";
          this.setID = "DamageP";
          break;
        case "zppe0021.view.ItemsDetail.DetailTimeCon":
          break;
      }
      this.objPage = this.getView().byId(this.setID);
      this.getForm = this.getView().byId("form" + this.setID);
    },
    _onEditList: function () {
      // stepInputID.getItems()[0].getContent()[0].getItems()[1].set
      var arrCheckBox = [
        {
          checkBoxID: "_IDGenCheckBoxPSP",
          listID: "_IDGenListDefectPSP",
        },
        {
          checkBoxID: "_IDGenCheckBoxSupplier",
          listID: "_IDGenListDefectSupplier",
        },
      ];
      const checkFalse = [];
      Object.entries(arrCheckBox).forEach(([key, value]) => {
        var getCheckBox = this.getView().byId(value.checkBoxID);
        checkFalse.push(getCheckBox.getSelected());
        if (getCheckBox.getSelected() == true) {
          var stepInputList = this.getView().byId(value.listID).getItems();
          Object.entries(stepInputList).forEach(([keyList, valueList]) => {
            var stepInput = valueList.getContent()[0].getItems()[1];
            stepInput.setEditable(true);
          });
        }
      });
      var checker = (checkFalse) => checkFalse.every((val) => val === false);
      if (checker(checkFalse) !== true) {
        this.objPage.setShowFooter(true);
      }
    },
    _onEditForm: function () {
      this.objPage.setShowFooter(true);
      var oEventBus = sap.ui.getCore().getEventBus();
      oEventBus.publish("SubItemDetail", "getForm", {
        getForm: this.getForm,
        edite: true,
      });
    },
    _onViewForm: function () {
      this.objPage.setShowFooter(false);
      var oEventBus = sap.ui.getCore().getEventBus();
      oEventBus.publish("SubItemDetail", "getForm", {
        getForm: this.getForm,
        edite: false,
      });
    },
    _onSavePress: function () {
      this.objPage.setShowFooter(false);
      if (this.setID == "DamageP") {
        var arrCheckBox = [
          {
            checkBoxID: "_IDGenCheckBoxPSP",
            listID: "_IDGenListDefectPSP",
          },
          {
            checkBoxID: "_IDGenCheckBoxSupplier",
            listID: "_IDGenListDefectSupplier",
          },
        ];
        Object.entries(arrCheckBox).forEach(([key, value]) => {
          var stepInputList = this.getView().byId(value.listID).getItems();
          Object.entries(stepInputList).forEach(([keyList, valueList]) => {
            var stepInput = valueList.getContent()[0].getItems()[1];
            stepInput.setEditable(false);
          });
        });
      } else {
        var oEventBus = sap.ui.getCore().getEventBus();

        oEventBus.publish("SubItemDetail", "getForm", {
          getForm: this.getForm,
          edite: false,
        });
      }
    },
    _onCancelPress: function () {
      this.objPage.setShowFooter(false);
      if (this.setID == "DamageP") {
        var arrCheckBox = [
          {
            checkBoxID: "_IDGenCheckBoxPSP",
            listID: "_IDGenListDefectPSP",
          },
          {
            checkBoxID: "_IDGenCheckBoxSupplier",
            listID: "_IDGenListDefectSupplier",
          },
        ];
        Object.entries(arrCheckBox).forEach(([key, value]) => {
          var stepInputList = this.getView().byId(value.listID).getItems();
          Object.entries(stepInputList).forEach(([keyList, valueList]) => {
            var stepInput = valueList.getContent()[0].getItems()[1];
            stepInput.setEditable(false);
          });
        });
      } else {
        var oEventBus = sap.ui.getCore().getEventBus();
        oEventBus.publish("SubItemDetail", "getForm", {
          getForm: this.getForm,
          edite: false,
        });
      }
    },
    _onDrillDown: function (oEvent, oType) {
      var iCon, ListNode, setVisible;
      if (oEvent.getSource().getIcon() == "sap-icon://slim-arrow-right") {
        iCon = "sap-icon://slim-arrow-down";
        setVisible = true;
      } else {
        iCon = "sap-icon://slim-arrow-right";
        setVisible = false;
      }
      if (oType == "PSP") {
        ListNode = this.getView().byId("_IDGenListDefectPSP");
      } else {
        ListNode = this.getView().byId("_IDGenListDefectSupplier");
      }

      oEvent.getSource().setIcon(iCon);
      ListNode.setVisible(setVisible);
    },
    FormatterDefect: function (value) {
      var data = value;
      var sum = 0;
      if (data !== null) {
        sum = value.reduce(function (acc, obj) {
          return acc + obj.DefectCount;
        }, 0);
      }
      return sum;
      // return sum;
    },
  });
});
