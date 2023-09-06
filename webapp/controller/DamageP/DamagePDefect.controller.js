sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/m/Label",
    "sap/m/Text",
    "sap/m/Input",
    "sap/ui/layout/form/FormContainer",
    "sap/ui/layout/form/FormElement",
    "sap/ui/core/Fragment",
    "zppe0021/controller/GI/component/GIForm",
    "sap/ui/model/Sorter",
    "sap/ui/core/library",
    "sap/ui/core/message/Message",
    "sap/ui/core/format/DateFormat",
    "sap/m/Column",
  ],
  function (
    BaseController,
    JSONModel,
    Filter,
    FilterOperator,
    Label,
    Text,
    Input,
    FormContainer,
    FormElement,
    Fragment,
    GIForm,
    Sorter,
    library,
    Message,
    DateFormat,
    Column
  ) {
    "use strict";
    var testList = [
      {
        text: "Node1",
        ref: "sap-icon://attachment-audio",
        nodes: [
          {
            text: "Node1-1",
            ref: "sap-icon://attachment-e-pub",
            nodes: [
              {
                text: "Node1-1-1",
                ref: "sap-icon://attachment-html",
              },
              {
                text: "Node1-1-2",
                ref: "sap-icon://attachment-photo",
                nodes: [
                  {
                    text: "Node1-1-1",
                    ref: "sap-icon://attachment-text-file",
                    nodes: [
                      {
                        text: "Node1-1-1-1",
                        ref: "sap-icon://attachment-video",
                      },
                      {
                        text: "Node1-1-1-2",
                        ref: "sap-icon://attachment-zip-file",
                      },
                      {
                        text: "Node1-1-1-3",
                        ref: "sap-icon://course-program",
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            text: "Node1-2",
            ref: "sap-icon://create",
          },
        ],
      },
      {
        text: "Node2",
        ref: "sap-icon://customer-financial-fact-sheet",
      },
    ];
    return BaseController.extend("zppe0021.controller.DamageP.DamagePDefect", {
      onInit() {
        // this._oModel = this.getOwnerComponent().getModel("ZPPE002_Product");
        // this.getView().setModel(this._oModel);
        var oModel = new JSONModel({
          PO: "",
          Defect: "",
          ComponentList: testList,
          ComponentTemp: [],
          StorageList: [],
          BatchHelpList: [],
          messageNoti: [],
        });

        this.getView().setModel(oModel, "Defect");
        this.oRouter = this.getOwnerComponent().getRouter();
        this.oRouter
          .getRoute("RouteDamagePDefect")
          .attachPatternMatched(this._onProductMatched, this);

        // this.setID = "DamageP";
        // this.objPage = this.getView().byId(this.setID);
        // this.getForm = this.getView().byId("form" + this.setID);
        // this.drillStatePSP = false;
        // this.drillStateSupplier = false;
        // this.arrCheckBox = [
        //   {
        //     name: "PSP",
        //     ButtonID: "_IDGenButtonPSP",
        //     checkBoxID: "_IDGenCheckBoxPSP",
        //     listID: "_IDGenListDefectPSP",
        //   },
        //   {
        //     name: "Supplier",
        //     ButtonID: "_IDGenButtonSupplier",
        //     checkBoxID: "_IDGenCheckBoxSupplier",
        //     listID: "_IDGenListDefectSupplier",
        //   },
        // ];
      },
      _onProductMatched: function (oEvent) {
        // this._oModel = this.getOwnerComponent().getModel("ZPPE002_Product");
        // this._POId = oEvent.getParameter("arguments").PO;
        // this._Plant = oEvent.getParameter("arguments").Plant;
        // this._Order = oEvent.getParameter("arguments").Order;
        this._PlantId = oEvent.getParameter("arguments").Plant;
        this._POId = oEvent.getParameter("arguments").PO;
        this._PCId = oEvent.getParameter("arguments").PC;
        this._PassDB = this.getOwnerComponent()
          .getModel("ObjModel")
          .getProperty("/component");
        this._refreshView();
        // this.Product = this.getOwnerComponent().getModel("Product");

        // var oModel = new JSONModel({
        //   title: "Damageed Packaging",
        //   header: this._POId,
        //   Order: this._Order,
        // });

        // this.getView().setModel(oModel, "DamageP");

        // this.getView().setModel(this.Product);

        // this.foundID = this.Product.oData.findIndex(
        //   (element) => element.productionOrder == this._POId
        // );
        // this.foundItemID = this.Product.oData[this.foundID].Item.findIndex(
        //   (element) => element.ItemNo == this._Order
        // );
        // console.log(this.Product.oData[foundID]);

        // this.getView().bindElement(
        //   "Product>/" + this.foundID + "/Item/" + this.foundItemID
        // );
        // this.getView().setModel(this._oModel);
      },
      _refreshView: function () {
        this._oModel = this.getOwnerComponent().getModel("ZPPE002_Product");
        var oModel = this.getView().getModel("Defect");
        oModel.setProperty("/PO", this._POId);
        oModel.setProperty("/Defect", this._PassDB);
        console.log(this._PassDB);
        var filter = [new Filter("MatGrp", "EQ", this._PassDB.MatGrp)];
        var masterhelp = this.fetchOdata("MasterHelpSet", filter);
        console.log(this._PassDB.MatGrp);
        masterhelp
          .then(
            function (data) {
              var resultMap = {};

              data.results.forEach(function (item) {
                var key = `${item.MatGrp}-${item.ReasonCat}-${item.ReasonCatDesc}`;
                var setObj = {
                  MatGrp: item.MatGrp,
                  MatGrpDesc: item.MatGrpDesc,
                  ReasonCat: item.ReasonCat,
                  ReasonCatDesc: item.ReasonCatDesc,
                  ReasonMvt: item.ReasonMvt,
                  ReasonMvtDesc: item.ReasonMvtDesc,
                };
                if (!resultMap[key]) {
                  resultMap[key] = {
                    MatGrp: item.MatGrp,
                    MatGrpDesc: item.MatGrpDesc,
                    ReasonCat: item.ReasonCat,
                    ReasonCatDesc: item.ReasonCatDesc,
                    ReasonMvt: [item.ReasonMvt],
                    ReasonMvtDesc: [item.ReasonMvtDesc],
                    DefectList: [setObj],
                  };
                } else {
                  resultMap[key].ReasonMvt.push(item.ReasonMvt);
                  resultMap[key].ReasonMvtDesc.push(item.ReasonMvtDesc);
                  resultMap[key].DefectList.push(setObj);
                }
              });

              var resultArray = Object.values(resultMap);
              oModel.setProperty("/ComponentList", resultArray);
              console.log(resultArray);
            }.bind(this)
          )
          .catch(function (oError) {
            alert(oError);
          });
      },
      fetchOdata: function (EntityName, oFilter) {
        console.log(EntityName);
        console.log(oFilter);
        var that = this;
        return new Promise(function (resolve, reject) {
          that._oModel.read("/" + EntityName + "?", {
            filters: oFilter,
            method: "GET",
            success: (oData) => {
              resolve(oData);
            },
            error: (oError) => {
              console.log(oError);
              reject(oError);
            },
          });
        });
      },
      _onTableUpate: function (event) {
        // var getPageTitle = this.getView().byId("ObjectPageSectionDamageP");
        // //reason
        // //actual
        // const count = event.getParameter("total");
        // getPageTitle.setTitle("Order Components(" + count + ")");
      },
      onGroupHeaderPress: function (oEvent) {
        console.log("press");
      },
      _onItemPress: function (oEvent) {
        var oCell = oEvent.getSource().getBindingContext("Product");
        var Order = oCell.getProperty("ItemNo");
        this.oRouter.navTo("RouteDamagePDefect", {
          Plant: this._Plant,
          PO: this._POId,
          Order: Order,
        });
        // this.oRouter.navTo("RouteDetailItem", {
        //   PO: this._POId,
        //   para: this._para,
        //   Item: this._Item,
        //   ItemNo: oData.ItemNo,
        // });
      },
      currencyFormatter: function (sVal) {
        return Math.round(sVal);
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
  }
);
