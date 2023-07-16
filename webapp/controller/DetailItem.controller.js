sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/mvc/XMLView",
  ],
  function (BaseController, JSONModel, XMLView) {
    "use strict";

    return BaseController.extend("zppe0021.controller.DetailItem", {
      onInit: function () {
        this.oRouter = this.getOwnerComponent().getRouter();
        this.oRouter
          .getRoute("RouteDetailItem")
          .attachPatternMatched(this._onProductMatched, this);

        var oEventBus = sap.ui.getCore().getEventBus();
        oEventBus.subscribe("SubItemDetail", "getForm", this._onEditForm, this);
      },
      _onProductMatched: function (oEvent) {

        this._para = oEvent.getParameter("arguments").para;
        this._POId = oEvent.getParameter("arguments").PO;
        this._Item = oEvent.getParameter("arguments").Item;
        this._ItemNo = oEvent.getParameter("arguments").ItemNo;
        this.Product = this.getOwnerComponent().getModel("Product").oData;
        this.foundID = this.Product.findIndex(
          (element) => element.productionOrder == this._POId
        );
        if (this.foundID > 0) {
          this.foundItemID = this.Product[this.foundID].Item.findIndex(
            (element) => element.ItemNo == this._ItemNo
          );
        }
        let viewName;
        let setTiltle;
        switch (this._Item) {
          case "GI":
            viewName = "zppe0021.view.ItemsDetail.DetailGI";
            setTiltle = "GI";
            this._FormName = "GIForm";
            break;
          case "GR":
            viewName = "zppe0021.view.ItemsDetail.DetailGR";
            setTiltle = "GR";
            this._FormName = "GRForm";
            break;
          case "Flushing":
            viewName = "zppe0021.view.ItemsDetail.DetailFlushing";
            setTiltle = "Flushing";
            break;
          case "DamageP":
            viewName = "zppe0021.view.ItemsDetail.DetailDamageP";
            setTiltle = "Damaged Package";
            break;
          case "TimeCon":
            viewName = "zppe0021.view.TimeCon.TimeConfWork";
            setTiltle = "Time Confirmation";
            break;

          case "TimeConDetail":
            viewName = "zppe0021.view.TimeCon.TimeCon";
            setTiltle = "Time Confirmation";
            break;
        }

        var oContainerLayout = this.getView().byId("containerLayoutDetail");
        var sNestedViewName = viewName;
        var that = this;
        XMLView.create({
          viewName: sNestedViewName,
        }).then(function (oNestedView) {
          oContainerLayout.removeAllContent();
          oContainerLayout.addContent(oNestedView);

          var edit = false;
          if (that._Item == "GI") {
            that._bidingForm(oNestedView.byId("formGI"), edit);
            oNestedView.bindElement(
              "Product>/" + that.foundID + "/Item/" + that.foundItemID
            );
          }
          if (that._Item == "GR") {
            that._bidingForm(oNestedView.byId("formGR"), edit);
            oNestedView.bindElement(
              "Product>/" + that.foundID + "/Item/" + that.foundItemID
            );
          }
          if (that._Item == "Flushing") {
            oNestedView.bindElement(
              "Product>/" + that.foundID + "/Item/" + that.foundItemID
            );
          }
          if (that._Item == "DamageP") {
            oNestedView.bindElement(
              "Product>/" + that.foundID + "/Item/" + that.foundItemID
            );
          }
          if (that._Item == "TimeCon") {
            // that.foundItemID = that.Product[that.foundID].times_oper.findIndex(
            //   (element) => element.Operation_ID == that._ItemNo
            // );
            oNestedView.bindElement(
              "Product>/0/times_oper/0"
              // "Product>/" + that.foundID + "/times_oper/" + that.foundItemID
            );
          }
        });

        var oModel = new JSONModel({
          title: setTiltle,
          header: this._POId,
        });

        this.getView().setModel(oModel, "setName");
      },
      _bidingForm: function (oEvent, oEdit) {
        var getForm = oEvent;
        getForm.removeAllContent();
        this.getObjecItem = this.Product[this.foundID].Item[this.foundItemID];

        var that = this;
        sap.ui.require(
          ["zppe0021/controller/component/" + this._FormName],
          function (exportedValue) {
            that._setBidingForm(getForm, exportedValue.Main, false, oEdit);
            if (that.getObjecItem["Plan"] !== false) {
              that._setBidingForm(getForm, exportedValue.Plan, "Plan", oEdit);
            }
            if (that.getObjecItem["Actual"] !== false) {
              that._setBidingForm(
                getForm,
                exportedValue.Actual,
                "Actual",
                oEdit
              );
            }
            if (that.getObjecItem["Meter"] !== false) {
              that._setBidingForm(getForm, exportedValue.Meter, "Meter", oEdit);
            }
          }
        );
      },
      _setBidingForm: function (oFormIds, oFormObj, oHeader, oEdit) {
        if (oHeader !== false) {
          var header = new sap.ui.core.Title({
            text: oHeader,
          });
          oFormIds.addContent(header);
        }
        if (oEdit == true) {
          Object.entries(oFormObj).forEach(([key, value]) => {
            var oLabel = new sap.m.Label({
              text: value.label,
            });
            var oText;
            if (oHeader !== false) {
              oText = new sap.m.Input({
                value: this.getObjecItem["" + oHeader + ""][value.valueID],
              });
            } else {
              oText = new sap.m.Input({
                value: this.getObjecItem[value.valueID],
              });
            }

            oFormIds.addContent(oLabel);
            oFormIds.addContent(oText);
          });
        } else {
          Object.entries(oFormObj).forEach(([key, value]) => {
            var oLabel = new sap.m.Label({
              text: value.label,
            });
            var oText;
            if (oHeader !== false) {
              if (value.unit == false) {
                oText = new sap.m.Text({
                  text: this.getObjecItem["" + oHeader + ""][value.valueID],
                });
              } else {
                oText = new sap.m.ObjectNumber({
                  number: this.getObjecItem["" + oHeader + ""][value.valueID],
                  unit: this.getObjecItem["" + oHeader + ""][value.unit],
                });
              }
            } else {
              if (value.unit == false) {
                oText = new sap.m.Text({
                  text: this.getObjecItem[value.valueID],
                });
              } else {
                oText = new sap.m.ObjectNumber({
                  number: this.getObjecItem[value.valueID],
                  unit: this.getObjecItem[value.unit],
                });
              }
            }

            oFormIds.addContent(oLabel);
            oFormIds.addContent(oText);
          });
        }
      },

      _onEditForm: function (sChanel, sEvent, oData) {
        var getForm = oData.getForm;
        var edit = oData.edite;
        this._bidingForm(getForm, edit);
      },
    });
  }
);