sap.ui.define(["sap/ui/core/mvc/Controller"], function (BaseController) {
  "use strict";

  return BaseController.extend("zppe0021.controller.Items.DamageP", {
    onInit() {
      this.setID = "DamageP";

      this.objPage = this.getView().byId(this.setID);
      this.getForm = this.getView().byId("form" + this.setID);
      this.drillStatePSP = false;
      this.drillStateSupplier = false;
      this.arrCheckBox = [
        {
          name: "PSP",
          ButtonID: "_IDGenButtonPSP",
          checkBoxID: "_IDGenCheckBoxPSP",
          listID: "_IDGenListDefectPSP",
        },
        {
          name: "Supplier",
          ButtonID: "_IDGenButtonSupplier",
          checkBoxID: "_IDGenCheckBoxSupplier",
          listID: "_IDGenListDefectSupplier",
        },
      ];
    },
    _onEditList: function () {
      // stepInputID.getItems()[0].getContent()[0].getItems()[1].set

      const checkFalse = [];
      Object.entries(this.arrCheckBox).forEach(([key, value]) => {
        var getCheckBox = this.getView().byId(value.checkBoxID);
        var getButtonDrillDown = this.getView().byId(value.ButtonID);
        checkFalse.push(getCheckBox.getSelected());
        if (getCheckBox.getSelected() == true) {
          if (value.name == "PSP") {
            this.drillStatePSP = false;
          } else if (value.name == "Supplier") {
            this.drillStateSupplier = false;
          }
          getCheckBox.setEditable(false);
          getButtonDrillDown.firePress();

          var stepInputList = this.getView().byId(value.listID).getItems();
          Object.entries(stepInputList).forEach(([keyList, valueList]) => {
            var stepInput = valueList.getContent()[0].getItems()[1];
            stepInput.setEditable(true);
          });
        } else {
          if (value.name == "PSP") {
            this.drillStatePSP = true;
          } else if (value.name == "Supplier") {
            this.drillStateSupplier = true;
          }
          getCheckBox.setEditable(true);
          getButtonDrillDown.firePress();
        }
      });
      var checker = (checkFalse) => checkFalse.every((val) => val === false);
      if (checker(checkFalse) !== true) {
        this.objPage.setShowFooter(true);
      }
    },

    _onSavePress: function () {
      this.objPage.setShowFooter(false);
      Object.entries(this.arrCheckBox).forEach(([key, value]) => {
        var getCheckBox = this.getView().byId(value.checkBoxID);
        getCheckBox.setEditable(true);
        var stepInputList = this.getView().byId(value.listID).getItems();
        Object.entries(stepInputList).forEach(([keyList, valueList]) => {
          var stepInput = valueList.getContent()[0].getItems()[1];
          stepInput.setEditable(false);
        });
      });
    },
    _onCancelPress: function () {
      this.objPage.setShowFooter(false);
      Object.entries(this.arrCheckBox).forEach(([key, value]) => {
        var getCheckBox = this.getView().byId(value.checkBoxID);
        getCheckBox.setEditable(true);
        var stepInputList = this.getView().byId(value.listID).getItems();
        Object.entries(stepInputList).forEach(([keyList, valueList]) => {
          var stepInput = valueList.getContent()[0].getItems()[1];
          stepInput.setEditable(false);
        });
      });
    },
    _onDrillDown: function (oEvent, oType) {
      var iCon, ListNode, setVisible;

      if (oType == "PSP") {
        ListNode = this.getView().byId("_IDGenListDefectPSP");
        this.drillStatePSP = this.drillStatePSP ? false : true;
        if (this.drillStatePSP == true) {
          iCon = "sap-icon://slim-arrow-down";
        } else {
          iCon = "sap-icon://slim-arrow-right";
        }
        oEvent.getSource().setIcon(iCon);
        ListNode.setVisible(this.drillStatePSP);
      } else if (oType == "Supplier") {
        ListNode = this.getView().byId("_IDGenListDefectSupplier");
        this.drillStateSupplier = this.drillStateSupplier ? false : true;
        if (this.drillStateSupplier == true) {
          iCon = "sap-icon://slim-arrow-down";
        } else {
          iCon = "sap-icon://slim-arrow-right";
        }
        oEvent.getSource().setIcon(iCon);
        ListNode.setVisible(this.drillStateSupplier);
      }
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
