import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ChevronsUpDown } from "lucide-react";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/ui/command";
import { useSelector } from "react-redux";

/* ================= EMPTY ITEM ================= */
const emptyItem = {
  categoryId: null,
  productId: null,
  hsnCode: "",
  description: "",
  quantity: 1,         
  unitPrice: "",
  amount: 0,
  discount: "",
  tax: 0,
};

const ItemsSection1 = ({ items, setInvoice }) => {
  const { categories } = useSelector((s) => s.categories);
  const { products } = useSelector((s) => s.products);

  /* ================= HELPERS ================= */
  const getCategoryName = (id) =>
    categories.find((c) => c._id === id)?.name || "Select Category";

  const getProductName = (id) =>
    products.find((p) => p._id === id)?.productname || "Select Product";


  const getFilteredProducts = (categoryId) => {
    // 🔹 category select nahi hai → ALL products
    if (!categoryId) return products;
  
    // 🔹 category select hai → filtered products
    return products.filter(
      (p) =>
        (typeof p.category === "string"
          ? p.category
          : p.category?._id) === categoryId
    );
  };

  /* ================= CATEGORY CHANGE ================= */
  const handleCategoryChange = (categoryId, index) => {
    setInvoice((prev) => {
      const updated = [...prev.items];
      updated[index] = {
        ...updated[index],
        categoryId,
        productId: null,
        hsnCode: "",
        description: "",
        quantity: 1,     // ✅ reset to 1
        unitPrice: "",
        amount: 0,
        discount: "",
        tax: 0,
      };
      return { ...prev, items: updated };
    });
  };

  /* ================= PRODUCT CHANGE ================= */
  const handleProductChange = (product, index) => {
    setInvoice((prev) => {
      const updated = [...prev.items];
      const qty = updated[index].quantity || 1;
      const price = Number(product.price || 0);
      const amount = qty * price;

      updated[index] = {
        ...updated[index],
        productId: product._id,
        hsnCode: product.sku || "",
        description: product.productname || "",
        unitPrice: price,
        amount: Number(amount.toFixed(2)),
        tax: Number(amount.toFixed(2)),
      };

      return { ...prev, items: updated };
    });
  };

  /* ================= ITEM CHANGE (AUTO CALC) ================= */
  const handleItemChange = (index, e) => {
    const { name, value } = e.target;
  
    setInvoice((prev) => {
      const updated = [...prev.items];
  
      // ✅ quantity ko kabhi empty / 0 mat hone do
      let newValue = value;
  
      if (name === "quantity") {
        newValue = Number(value) < 1 || value === "" ? 1 : Number(value);
      }
  
      updated[index] = {
        ...updated[index],
        [name]: newValue,
      };
  
      const qty = Number(updated[index].quantity || 1);
      const price = Number(updated[index].unitPrice || 0);
      const discountPercent = Number(updated[index].discount || 0);
  
      const amount = qty * price;
      const discountAmount = (amount * discountPercent) / 100;
      const taxableAmount = Math.max(amount - discountAmount, 0);
  
      updated[index].amount = Number(amount.toFixed(2));
      updated[index].tax = Number(taxableAmount.toFixed(2));
  
      return { ...prev, items: updated };
    });
  };

const addRow = () =>
         setInvoice((prev) => ({
         ...prev,
         items: [...prev.items, { ...emptyItem }],
        }));

  const removeRow = (index) =>
    setInvoice((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index),
    }));

  return (
    <>
      <CardContent className="space-y-4">
        <h1 className="text-2xl font-semibold">Items</h1>

        <div className="overflow-x-auto">
          <div className="min-w-max space-y-2">

            {/* ===== HEADER ===== */}
            <div className="grid grid-flow-col auto-cols-[200px] gap-3 bg-gray-100 p-2 font-semibold rounded text-sm">
              <div>Category</div>
              <div>Product</div>
              <div>HSN</div>
              <div>Description</div>
              <div>Qty</div>
              <div>Price</div>
              <div>Amount</div>
              <div>Discount %</div>
              <div>Taxable</div>
              <div>Action</div>
            </div>

            {/* ===== ROWS ===== */}
            {items.map((item, index) => (
              <div
                key={index}
                className="grid grid-flow-col auto-cols-[200px] gap-3 p-2 border rounded items-start"
              >
                {/* CATEGORY */}
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="justify-between w-full">
                      {getCategoryName(item.categoryId)}
                      <ChevronsUpDown className="h-4 w-4 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-56 p-0">
                    <Command>
                      <CommandInput placeholder="Search category..." />
                      <CommandEmpty>No category</CommandEmpty>
                      <CommandGroup>
                        {categories.map((cat) => (
                          <CommandItem
                            key={cat._id}
                            onSelect={() =>
                              handleCategoryChange(cat._id, index)
                            }
                          >
                            {cat.name}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </Command>
                  </PopoverContent>
                </Popover>

                {/* PRODUCT */}
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="justify-between w-full">
                      {getProductName(item.productId)}
                      <ChevronsUpDown className="h-4 w-4 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-64 p-0">
                    <Command>
                      <CommandInput placeholder="Search product..." />
                      <CommandEmpty>No product</CommandEmpty>
                      <CommandGroup>
                        {getFilteredProducts(item.categoryId).map((prod) => (
                          <CommandItem
                            key={prod._id}
                            onSelect={() =>
                              handleProductChange(prod, index)
                            }
                          >
                             {prod.productname && (
                                <div className="flex justify-between w-full border p-2 rounded-xl cursor-pointer">
                                  <div>
                                    <h2 className="text-lg font-semibold text-gray-800">
                                      {prod.productname}
                                    </h2>
                                    <p className="text-sm text-gray-500">
                                      Available Quantity
                                    </p>
                                  </div>

                                  <div className="w-12 h-12 flex items-center justify-center rounded-full bg-green-100 text-green-700 font-bold">
                                    {prod.stock}
                                  </div>
                                </div>
                              )}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </Command>
                  </PopoverContent>
                </Popover>

                <Input value={item.hsnCode} readOnly />
                <Textarea value={item.description} readOnly />

                <Input
                  name="quantity"
                  type="number"
                  min={1}
                  value={item.quantity}
                  onChange={(e) => handleItemChange(index, e)}
                />

                <Input
                  name="unitPrice"
                  type="number"
                  value={item.unitPrice}
                  onChange={(e) => handleItemChange(index, e)}
                />

                <Input value={item.amount} readOnly />

                <Input
                  name="discount"
                  type="number"
                  value={item.discount}
                  onChange={(e) => handleItemChange(index, e)}
                />

                <Input value={item.tax} readOnly />

                <Button
                  variant="destructive"
                  onClick={() => removeRow(index)}
                >
                  X
                </Button>
              </div>
            ))}
            
          </div>
        </div>
      </CardContent>

      <div className="flex justify-end mt-4">
        <Button onClick={addRow} className='p-4'>Add Row</Button>
      </div>
    </>
  );
};

export default ItemsSection1;