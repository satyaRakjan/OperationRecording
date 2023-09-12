sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/core/Fragment",
    "sap/m/MessageBox",
    "sap/ui/core/format/DateFormat",
    "sap/ui/core/message/Message",
    "sap/ui/core/library",
    "zppe0021/controller/Flushing/component/FlushingForm",
    "sap/m/Label",
    "sap/m/Text",
    "sap/m/Input",
    "sap/ui/layout/form/Form",
    "sap/ui/layout/form/FormContainer",
    "sap/ui/layout/form/FormElement",
    "sap/ui/model/Sorter",
  ],
  function (
    BaseController,
    JSONModel,
    Filter,
    FilterOperator,
    Fragment,
    MessageBox,
    DateFormat,
    Message,
    library,
    FlushingForm,
    Label,
    Text,
    Input,
    Form,
    FormContainer,
    FormElement,
    Sorter
  ) {
    "use strict";
    var oDateFormat = DateFormat.getInstance({
      pattern: "yyyyMMdd",
      style: "medium",
      // calendarType: "Buddhist",
    });
    var oDateFormatDisplay = DateFormat.getInstance({
      pattern: "dd-MM-yyyy",
      style: "medium",
      // calendarType: "Buddhist",
    });
    var DocDateFormat = DateFormat.getInstance({ pattern: "MMddyyyy" });

    var MessageType = library.MessageType;

    return BaseController.extend("zppe0021.controller.Flushing.Flushing", {
      onInit() {
        this.oRouter = this.getOwnerComponent().getRouter();
        // var oMessageManager = sap.ui.getCore().getMessageManager();
        var oModel = new JSONModel({
          PO: "",
          ComponentList: [],
          ComponentTemp: [],
          ProductCodeList: [],
          StorageList: [],
          BatchHelpList: [],
          messageNoti: [],
        });
        this.getView().setModel(oModel, "Flushing");
        this.oRouter
          .getRoute("RouteFlushing")
          .attachPatternMatched(this._onProductMatched, this);

        var oView = this.getView();

        this._MessageNoti = Fragment.load({
          id: this.createId("MessageNoti"),
          name: "zppe0021.view.fragment.MessageNoti",
          controller: this,
        }).then(function (oDialog) {
          oView.addDependent(oDialog);
          return oDialog;
        });

        this._StroageDialog = Fragment.load({
          id: this.createId("filterStroage"),
          name: "zppe0021.view.fragment.filterStorageLocation",
          controller: this,
        }).then(function (oDialog) {
          oView.addDependent(oDialog);
          return oDialog;
        });

        this._BatchNoDialog = Fragment.load({
          id: this.createId("filterBatch"),
          name: "zppe0021.view.fragment.filterBatchNo",
          controller: this,
        }).then(function (oDialog) {
          oView.addDependent(oDialog);
          return oDialog;
        });

        this._ProductCodeDialog = Fragment.load({
          id: this.createId("ProductCode"),
          name: "zppe0021.view.fragment.filterProductCode",
          controller: this,
        }).then(function (oDialog) {
          oView.addDependent(oDialog);
          return oDialog;
        });

        this._BatchDialog = Fragment.load({
          id: this.createId("BatchDialog"),
          name: "zppe0021.view.fragment.batchDialog",
          controller: this,
        }).then(function (oDialog) {
          oView.addDependent(oDialog);
          return oDialog;
        });
      },

      _onProductMatched: function (oEvent) {
        this._POId = oEvent.getParameter("arguments").PO;
        this._Plant = oEvent.getParameter("arguments").Plant;
        this._refreshView();
      },
      _refreshView: function () {
        this._oModel = this.getOwnerComponent().getModel("ZPPE002_Product");
        var oModel = this.getView().getModel("Flushing");
        // oModel.setProperty("/ComponentTemp", []);
        // var oFilter = [new Filter("ProductionOrder", "EQ", this._POId)];

        var filterPlant = [new Filter("Plant", "EQ", this._Plant)];
        var oFilter = [
          new Filter("Order", "EQ", this._POId),
          new Filter("TransType", "EQ", "03"),
        ];

        var getOdata = this.fetchOdata("ZPPE002LogSet", oFilter);
        var getStorageList = this.fetchOdata("SlocHelpSet", filterPlant);
        var getBatchHelpList = this.fetchOdata("BatchHelpSet", filterPlant);
        var getProductList = this.fetchOdata("ProductListSet", filterPlant);

        getOdata
          .then(
            function (data) {
              var oDataCopie = [...data.results];
              console.log(oDataCopie);

              var Order = this._POId,
                ComponentTemp = oModel
                  .getProperty("/ComponentTemp")
                  .filter(function (component) {
                    return component.Order === Order;
                  });
              var addTempToDataCopie = oDataCopie.concat(ComponentTemp);

              oModel.setProperty("/PO", this._POId);
              oModel.setProperty("/ComponentList", addTempToDataCopie);
              this.refreshTable(oModel);
            }.bind(this)
          )
          .catch(function (oError) {
            alert(oError);
          });

        getStorageList
          .then(
            function (data) {
              var oDataCopie = [...data.results];

              oModel.setProperty("/StorageList", oDataCopie);
              var TableFilterStroage = Fragment.byId(
                this.createId("filterStroage"),
                "StorageLocationDialog"
              );

              TableFilterStroage.setModel(oModel);
            }.bind(this)
          )
          .catch(function (oError) {
            alert(oError);
          });

        getBatchHelpList
          .then(
            function (data) {
              var oDataCopie = [...data.results];

              oModel.setProperty("/BatchHelpList", oDataCopie);
              var TableFilterBatch = Fragment.byId(
                this.createId("filterBatch"),
                "BatchNoDialog"
              );

              TableFilterBatch.setModel(oModel);
            }.bind(this)
          )
          .catch(function (oError) {
            alert(oError);
          });

        getProductList
          .then(
            function (data) {
              var oDataCopie = [...data.results];
              oModel.setProperty("/ProductCodeList", oDataCopie);
              var TableFilterProduct = Fragment.byId(
                this.createId("ProductCode"),
                "ProductCodeDialog"
              );

              TableFilterProduct.setModel(oModel);
            }.bind(this)
          )
          .catch(function (oError) {
            alert(oError);
          });
      },
      fetchOdata: function (EntityName, oFilter) {
        var that = this;
        return new Promise(function (resolve, reject) {
          that._oModel.read("/" + EntityName + "?", {
            filters: oFilter,
            method: "GET",
            success: (oData) => {
              resolve(oData);
            },
            error: (oError) => {
              reject(oError);
            },
          });
        });
      },
      createOdata: function (EntityName, oVal, oType) {
        var that = this;
        var msgList = [];
        var msg;
        if (oType === "Post") {
          msg = "โพสต์";
        } else if (oType === "Delete") {
          msg = "ลบ";
        }
        return new Promise(function (resolve, reject) {
          that._oModel.create("/" + EntityName, oVal, {
            success: (oData, response) => {
              oData.ItemSet.results.forEach((item) => {
                var message = {
                  title: "Material: " + item.Material,
                  subtitle: "รายการ: " + item.ItemNo,
                  type: MessageType.Success,
                  message: msg + "สำเร็จ",
                  description:
                    "Material: " +
                    item.Material +
                    " รายการ :" +
                    item.ItemNo +
                    " " +
                    msg +
                    "สำเร็จ",
                };

                msgList.push(message);
              });
              resolve(msgList);
            },
            error: (oError) => {
              console.log(oError);
              reject(
                new Message({
                  message: "Error ",
                  type: MessageType.Error,
                  description: msg + "ไม่สำเร็จ",
                })
              );
            },
          });
        });
      },
      refreshTable: function (oModel) {
        oModel.refresh(true);
        var tableFlushing = this.getView().byId("tableFlushing");
        var oBinding = tableFlushing.getBinding("items");
        var oSorter = [
          new Sorter("temp", false),
          new Sorter("Material", false),
        ];

        var getFilter = [new Filter("DeleteFlag", "NE", true)];

        oBinding.filter(getFilter);
        oBinding.sort(oSorter);
      },
      _handleAdd: function (oEvent) {
        if (!this.oMPDialog) {
          this.oMPDialog = this.loadFragment({
            id: this.createId("addPoFragment"),
            name: "zppe0021.view.fragment.addComponent",
            controller: this,
          });
        }

        this.oMPDialog.then(
          function (oDialog) {
            this.oDialog = oDialog;
            this.oDialog.open();
            Fragment.byId(this.createId("addPoFragment"), "BoxForm").setVisible(
              false
            );
          }.bind(this)
        );
        // var oModel = this.getView().getModel("Flushing");
        // var aComponentListTemp = oModel.getProperty("/ComponentTemp");
        // var aComponentList = oModel.getProperty("/ComponentList");

        // var newBatch = {
        //   Batch: "",
        //   DeleteFlag: false,
        //   DocDate: oDateFormat.format(new Date()),
        //   ItemNo: "",
        //   ItemText: "",
        //   Location: "",
        //   Material: "",
        //   InOut: false,
        //   // ProductName: this._PassDB.ProductName,
        //   Order: this._POId,
        //   Plant: this._Plant,
        //   PostingDate: "00000000",
        //   Qty: "0.000",
        //   TransType: "03",
        //   Unit: "L",
        //   temp: true,
        // };
        // aComponentListTemp.push(newBatch);
        // aComponentList.push(newBatch);
        // this.refreshTable(oModel);
      },

      _handleEdit: function (oEvent) {
        var FlushingPage = this.getView().byId("Flushing"),
          footerState = FlushingPage.getShowFooter() ? false : true;
        FlushingPage.setShowFooter(footerState);
        // TableGI.setMode("MultiSelect");
      },
      _onCancel: function (oEvent) {
        var FlushingPage = this.getView().byId("Flushing"),
          TableFlushing = this.getView().byId("tableFlushing");
        FlushingPage.setShowFooter(false);
        TableFlushing.setMode("None");
      },
      onSelectionChange: function (oEvent) {
        // var aSelectedItems = oEvent.getParameter("listItems");
        // var bSelectionAllowed = true;
        // aSelectedItems.forEach(function (oItem) {
        //   var oContext = oItem.getBindingContext("GI");
        //   var sRequirementQty = oContext.getProperty("RequirementQty");
        //   if (parseFloat(sRequirementQty) > 0) {
        //     bSelectionAllowed = false;
        //     return;
        //   }
        // });
        // if (!bSelectionAllowed) {
        //   oEvent.getSource().removeSelections(true); // Remove the selections from the table
        //   MessageBox.error("Cannot select rows with non-empty RequirementQty.");
        // }
      },

      _onTableUpate: function (event) {
        var getPageTitle = this.getView().byId("listTitle");
        //reason
        //actual
        const count = event.getParameter("total");
        getPageTitle.setText("Components(" + count + ")");
      },
      _onHelpRequest: function (oEvent, oDailogName) {
        var sInputValue = oEvent.getSource().getValue();
        if (oDailogName == "Code") {
          this._ProductCodeDialog.then(function (oDialog) {
            // oDialog
            //   .getBinding("items")
            //   .filter([
            //     new Filter("ProductCode", FilterOperator.Contains, sInputValue),
            //   ]);
            oDialog.open(sInputValue);
          });
        }
      },

      onValueHelpBatchNo: function (oEvent) {
        var batchDialogModel = this.oBatchDialog.getModel();
        // var getStroageLoacate =
        //   oEvent.getSource().oParent.oParent.mAggregations.formElements[0]
        //     .mAggregations.fields[0];

        // console.log(this._PassDB.ProductCode);
        var oFilter = [
          new Filter(
            "StorageLocation",
            FilterOperator.Contains,
            batchDialogModel.getProperty("/Location")
          ),
          new Filter(
            "ProductCode",
            FilterOperator.Contains,
            batchDialogModel.getProperty("/Material")
          ),
        ];
        // this.setStroageHelp = getStroageLoacate;
        // this.setBatchNo = oEvent.getSource();
        // if (getStroageLoacate.getValue() == "") {
        // } else {
        //   oFilter.push(
        //     new Filter(
        //       "StorageLocation",
        //       FilterOperator.Contains,
        //       getStroageLoacate.getValue()
        //     )
        //   );
        // }

        var sInputValue = oEvent.getSource().getValue();
        this._BatchNoDialog.then(function (oDialog) {
          oDialog.getBinding("items").filter(oFilter);
          oDialog.open(sInputValue);
        });
      },
      onValueHelpStorage: function (oEvent) {
        // this.setStroageLocate = oEvent.getSource();
        var sInputValue = oEvent.getSource().getValue();
        this._StroageDialog.then(function (oDialog) {
          // oDialog
          //   .getBinding("items")
          //   .filter([
          //     new Filter(
          //       "StorageLocation",
          //       FilterOperator.Contains,
          //       sInputValue
          //     ),
          //   ]);
          oDialog.open(sInputValue);
        });
      },
      onValueHelpProductCode: function (oEvent) {
        // this.setProductCode = oEvent.getSource();
        var sInputValue = oEvent.getSource().getValue();
        this._ProductCodeDialog.then(function (oDialog) {
          oDialog.open(sInputValue);
        });
      },
      _onFilterSearch: function (oEvent, oDailogName) {
        var sValue = oEvent.getParameter("value");
        var oFilter = [];
        if (oDailogName == "Stroage") {
          oFilter.push(
            new Filter("StorageLocation", FilterOperator.Contains, sValue)
          );
        } else if (oDailogName == "Batch") {
          oFilter.push(new Filter("Batch", FilterOperator.Contains, sValue));
        } else if (oDailogName == "Code") {
          oFilter.push(
            new Filter("ProductCode", FilterOperator.Contains, sValue)
          );
        }

        var oBinding = oEvent.getParameter("itemsBinding");
        oBinding.filter(oFilter);
      },

      _onFilterConfirm: function (oEvent, oDailogName) {
        var oSelectedItem = oEvent.getParameter("selectedContexts");
        if (typeof this.oBatchDialog !== "undefined") {
          var batchDialogModel = this.oBatchDialog.getModel();
        }
        var getObj = oSelectedItem[0].getObject();
        oEvent.getSource().getBinding("items").filter([]);
        if (!oSelectedItem) {
          return;
        }
        if (oDailogName == "Stroage") {
          batchDialogModel.setProperty("/Location", getObj.StorageLocation);
          // this.setStroageLocate.setValue(
          //   oSelectedItem[0].getProperty("StorageLocation")
          // );
        } else if (oDailogName == "Batch") {
          // var getBatchObj = oSelectedItem[0].getObject();
          batchDialogModel.setProperty("/Batch", getObj.Batch);
          batchDialogModel.setProperty("/Location", getObj.StorageLocation);
          batchDialogModel.setProperty("/Material", getObj.ProductCode);
          // if (this.setBatchNo.getValue() == "") {
          //   this.setStroageHelp.setValue(
          //     oSelectedItem[0].getProperty("StorageLocation")
          //   );

          //   this.setBatchNo.setValue(getBatchObj.Batch);
          // } else {
          //   this.setBatchNo.setValue(getBatchObj.Batch);
          // }
        } else if (oDailogName == "Code") {
          console.log(Fragment.byId(this.createId("addPoFragment"), "BoxForm"));
          // console.log(ProductCodeIuput);
          if (typeof oSelectedItem !== "undefined") {
            Fragment.byId(this.createId("addPoFragment"), "BoxForm").setVisible(
              true
            );

            var ProductCodeIuput = this._getFragMentbyID("ProductCodeIuput");
            ProductCodeIuput.setValue(
              oSelectedItem[0].getProperty("ProductCode")
            );
            console.log(ProductCodeIuput);
            console.log(oSelectedItem[0].getProperty("ProductCode"));
            var ProductDes = this._getFragMentbyID("ProductDes");
            ProductDes.setValue(oSelectedItem[0].getProperty("ProductDesc"));

            var ReqDate = this._getFragMentbyID("ReqDate");
            ReqDate.setValue(oDateFormat.format(new Date()));
            this._getPoCodeObject = oSelectedItem[0];
          }
          // batchDialogModel.setProperty("/Material", getObj.ProductCode);

          // batchDialogModel.setProperty("/Unit", getObj.Unit);
          // this.setProductCode.setValue(
          //   oSelectedItem[0].getProperty("ProductCode")
          // );
        }
      },
      _getFragMentbyID: function (sID) {
        var result = Fragment.byId(this.createId("addPoFragment"), sID);
        return result;
      },
      _onSaveButtonPress: function (event) {
        var ProductCodeIuput = this._getFragMentbyID("ProductCodeIuput");
        console.log(ProductCodeIuput);
        if (ProductCodeIuput.getValue() == "") {
          ProductCodeIuput.setValueState("Error");
        } else {
          ProductCodeIuput.setValueState("None");

          var oModel = this.getView().getModel("Flushing");
          var aComponentListTemp = oModel.getProperty("/ComponentTemp");
          var aComponentList = oModel.getProperty("/ComponentList");
          var newBatch = {
            Batch: "",
            DeleteFlag: false,
            DocDate: oDateFormat.format(new Date()),
            ItemNo: this.generateRunningItemNo(ProductCodeIuput.getValue()),
            ItemText: "",
            Location: "",
            Material: ProductCodeIuput.getValue(),
            InOut: false,
            // ProductName: this._PassDB.ProductName,
            Order: this._POId,
            Plant: this._Plant,
            PostingDate: "00000000",
            Qty: "0.000",
            TransType: "03",
            Unit: "L",
            temp: true,
          };
          aComponentListTemp.push(newBatch);
          aComponentList.push(newBatch);
          console.log(newBatch);
          this.refreshTable(oModel);
          this.oDialog.close();
        }
      },
      _handleDelete: async function (oEvent) {
        var oTable = this.getView().byId("tableFlushing");
        var aSelectedItems = oTable.getSelectedItems();
        var oModel = this.getView().getModel("Flushing");
        oModel.setProperty("/messageNoti", []);
        var getNotis = oModel.getProperty("/messageNoti");
        var oMessage;
        var that = this;
        var delList = [];
        aSelectedItems.forEach(function (oSelectedItem, index) {
          var oContext = oSelectedItem.getBindingContext("Flushing");
          var sItemPath = oContext.getObject();
          var copieObject = {
            ...sItemPath,
          };
          if (sItemPath.temp == true) {
            var aItems = oModel.getProperty("/ComponentTemp");
            var iIndexToRemove = aItems.findIndex(function (item) {
              return item === sItemPath;
            });
            if (iIndexToRemove !== -1) {
              aItems.splice(iIndexToRemove, 1);
              oModel.setProperty("/ComponentTemp", aItems);
              oMessage = {
                title: "รายการ: " + sItemPath.Material,
                subtitle: "",
                type: MessageType.Success,
                message: "ลบสำเร็จ",
                description: "รายการ: " + sItemPath.Material + "ลบสำเร็จ",
              };

              getNotis.push(oMessage);
            }
          } else {
            copieObject["DeleteFlag"] = true;
            delete copieObject.ItemSet;
            delete copieObject.__metadata;

            if (copieObject["DeleteFlag"] === true) {
              delList.push(copieObject);
            }
          }
        });

        if (delList.length > 0) {
          var result = await that.createOdata(
            "ZPPE002LogSet",
            { ItemSet: delList },
            "Delete"
          );
          // console.log(result);
          result.forEach((msg, index) => {
            getNotis.push(msg);
            if (aSelectedItems.length == index + 1) {
              console.log(msg);
              that._handleRefresh(oModel);
            }
          });
        } else {
          that._handleRefresh(oModel);
        }
      },
      _handlePost: async function (oEvent) {
        var getList = this.getView().byId("tableFlushing");
        var aSelectedItems = getList.getSelectedItems();

        var oModel = this.getView().getModel("Flushing");
        oModel.setProperty("/messageNoti", []);
        var getNotis = oModel.getProperty("/messageNoti");
        var ComponentTemp = oModel.getProperty("/ComponentTemp");
        var that = this;
        var postlist = [];
        aSelectedItems.forEach(async function (oSelectedItem, index) {
          // oSelectedItem.getCells()

          var oContext = oSelectedItem.getBindingContext("Flushing");
          var oSelectedObject = oContext.getObject();
          var copieObject = {
            ...oSelectedObject,
          };
          delete copieObject.temp;
          delete copieObject.ItemSet;
          delete copieObject.__metadata;

          if (oSelectedObject.temp === true) {
            const indexTemp = ComponentTemp.findIndex(
              (item) => item.ItemNo === oSelectedObject.ItemNo
            );
            ComponentTemp.splice(indexTemp, 1);
          }

          copieObject.PostingDate = oDateFormat.format(new Date());
          // var oFilter = [
          //   new Filter("Order", "EQ", copieObject.Order),
          //   new Filter("TransType", "EQ", "03"),
          //   new Filter("Material", "EQ", copieObject.Material),
          // ];
          // var  = await this.fetchOdata("ZPPE002LogSet", oFilter);
          if (copieObject.Material !== "") {
            if (copieObject.ItemNo !== "") {
              postlist.push(copieObject);
            }
            // else {
            //   var getItemNo = that.generateRunningItemNo(copieObject.Material);
            //   copieObject.ItemNo = getItemNo;
            //   postlist.push(copieObject);
            // }

            // var getListItem = oModel.getProperty("/ComponentList");

            // postlist.push(copieObject);
          }
        });
        var result = await that.createOdata(
          "ZPPE002LogSet",
          { ItemSet: postlist },
          "Post"
        );
        if (postlist.length > 0) {
          // console.log(result);
          result.forEach((msg, index) => {
            getNotis.push(msg);
            if (aSelectedItems.length == index + 1) {
              that._handleRefresh(oModel);
            }
          });
        }
      },
      generateRunningItemNo: function (oMaterial, oItemNo) {
        var highestItemNo = 0;
        var oModel = this.getView().getModel("Flushing");
        var getListItem = oModel.getProperty("/ComponentList");
        var filteredMaterial = getListItem.filter(
          (item) => item.Material === oMaterial
        );
        filteredMaterial.forEach(function (obj) {
          var itemNo = parseInt(obj.ItemNo, 10);
          if (!isNaN(itemNo) && itemNo > highestItemNo) {
            highestItemNo = itemNo;
          }
        });

        var runningItemNo = (highestItemNo + 1).toString().padStart(5, "0");

        // this.oBatchDialog.getModel().setProperty("/ItemNo", runningItemNo);
        return runningItemNo;
      },
      _handleRefresh: function (oModel) {
        this._refreshView();
        var oMessagePopover = Fragment.byId(
          this.createId("MessageNoti"),
          "_Message"
        );
        oMessagePopover.setModel(oModel);
      },
      _onCancelButtonPress: function (sEvent) {
        var inPutDialog = Fragment.byId(
          this.createId("addPoFragment"),
          "ProductCodeIuput"
        );
        inPutDialog.setValue();
        this.oDialog.close();
      },
      _onMessagePopoverPress: function (oEvent) {
        var oSourceControl = oEvent.getSource();
        this._MessageNoti.then(
          function (oMessagePopover) {
            oMessagePopover.openBy(oSourceControl);
          }.bind(this)
        );
      },
      _handleCancel: function (oEvent) {
        var GIPage = this.getView().byId("Flushing"),
          footerState = GIPage.getShowFooter() ? false : true;
        GIPage.setShowFooter(footerState);
        var oModel = this.getView().getModel("Flushing");
        oModel.setProperty("/messageNoti", []);
      },
      _onItemPress: function (oEvent) {
        var oCell = oEvent.getSource().getBindingContext("Flushing");
        var batchForm = Fragment.byId(
          this.createId("BatchDialog"),
          "batchForm"
        );
        var getFormat = this._setFormatForm(oCell);
        var oDialogModel = new JSONModel(oCell.getObject());
        batchForm.removeAllFormContainers();

        batchForm.addFormContainer(getFormat);
        this._BatchDialog.then(
          function (oDialog) {
            this.oBatchDialog = oDialog;
            oDialog.setModel(oDialogModel);
            // oDialog.setTitle(
            //   "Material:" +
            //     oCell.getProperty("Material") +
            //     " ItemNo:" +
            //     oCell.getProperty("ItemNo")
            // );
            oDialog.open();
          }.bind(this)
        );
        // this.getOwnerComponent()
        //   .getModel("ObjModel")
        //   .setProperty("/component", oCell.getObject(), null, true);
        // this.oRouter.navTo("RouteFlushingBatch", {
        //   Plant: this._Plant,
        //   PO: this._POId,
        //   PC: ProductCode,
        //   // StroLo: StorageLocation,
        // });
      },
      _onSaveBatchchange: function (event) {
        this.getView().getModel("Flushing").refresh(true);
        this.oBatchDialog.close();
      },
      _onCancelBatchchange: function (sEvent) {
        this._refreshView();
        this.oBatchDialog.close();
      },
      _setFormatForm: function (oContext) {
        var result = FlushingForm.findFormName();
        var element, fContainer;
        var FormEML = [];

        Object.entries(result).forEach(([key, value]) => {
          element = this._detectBidingID(value, oContext);
          FormEML.push(element);
        });

        fContainer = new FormContainer({
          formElements: FormEML,
        });
        return fContainer;
      },
      _detectBidingID: function (oValForm, oContext) {
        var getObj = oContext.getObject();
        var checkTemp = getObj.temp === true ? true : false;
        var result, oInputHelp;

        var setFlexBox = new sap.m.FlexBox({
          alignItems: "Center",
          justifyContent: "SpaceBetween",
        });
        //     <FlexBox id="_IDGenFlexBox3" alignItems="Center"
        //     justifyContent="SpaceBetween">
        //     <ObjectIdentifier id="_IDGenTextDisplay1" title="{Flushing>Material}" />
        //     <Switch id="_IDGenSwitch1" state="{Flushing>InOut}" customTextOn="IN"
        //         customTextOff="OUT" />
        // </FlexBox>
        // var that = this;
        switch (oValForm.valueID) {
          case "Material":
            var setInput = new Input({
              value: {
                path: "/Material",
              },
              enabled: false,
              editable: true,
            });
            var setSwitch = new sap.m.Switch({
              state: { path: "/InOut" },
              customTextOn: "IN",
              customTextOff: "OUT",
            });
            setFlexBox.addItem(setInput);
            setFlexBox.addItem(setSwitch);
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [setFlexBox],
            });
            break;
          case "Location":
            oInputHelp = new Input({
              enabled: true,
              showValueHelp: true,
              valueHelpOnly: true,
              showSuggestion: true,
              suggestionItems: {
                path: "/StorageList",
                template: new sap.ui.core.Item({
                  text: "{StorageLocation}",
                }),
              },
              valueHelpRequest: this.onValueHelpStorage.bind(this),
              value: {
                path: "/Location",
              },
            });

            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [oInputHelp],
            });
            break;
          case "Batch":
            //oContext.getProperty("Batch");
            oInputHelp = new Input({
              enabled: true,
              showValueHelp: true,
              valueHelpOnly: true,
              showSuggestion: true,
              suggestionItems: {
                path: "/BatchHelpList",
                template: new sap.ui.core.Item({
                  text: "{Batch}",
                }),
              },
              valueHelpRequest: this.onValueHelpBatchNo.bind(this),
              value: {
                path: "/Batch",
              },
            });
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [oInputHelp],
            });

            break;
          case "Qty":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new Input({
                  value: {
                    path: "/Qty",
                  },
                  // liveChange: this.onChange.bind(this),
                  type: "Number",
                  enabled: true,
                  editable: true,
                  description: "Lts.",
                  fieldWidth: "60%",
                }),
              ],
            });
            break;
          case "ItemText":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new Input({
                  enabled: true,
                  value: {
                    path: "/ItemText",
                  },
                  editable: true,
                }),
              ],
            });
            break;
          case "ItemNo":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new Input({
                  value: {
                    path: "/ItemNo",
                  },
                  enabled: false,
                  editable: true,
                }),
              ],
            });
          // case "InOut":
          //   result = new FormElement({
          //     label: new Label({
          //       text: oValForm.label,
          //     }),
          //     fields: [
          //       new Input({
          //         enabled: true,
          //         value: {
          //           path: "/ItemText",
          //         },
          //         editable: true,
          //       }),
          //     ],
          //   });
          //   break;
        }

        return result;
      },
    });
  }
);
