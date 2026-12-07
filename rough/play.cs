#:property PublishAot=false
// int Add(int a, int b)=>a+b;

// // Console.Write(Add(1,4));

// List<string> name = ["abc","dbc"];
// name.Add("vick");

// var stores = new Dictionary<string, int>
// {
//     ["pic"] = 90,
//     ["vic"] = 94
// };

// var data = new Dictionary<string, object>
// {
//     ["name"] = "priya",
//     ["age"] = 25,
//     ["active"] = true
// };
// if( data["age"] is int age)
// Console.Write( $"{++age}, {age is 26} and random: {Random.Shared.Next(1000,9999)}");



// using System.Text.Json;

// var user1 = new User{ name = "vick" };

// Console.Write(JsonSerializer.Serialize<User>(user1));
// 


// using System.Text.Json;

// List<Product> products = [
//     new("pen", 50, "office"),
//     new("pencil", 509, null),
//     new("penda", 507, "zoo"),
// ];

// var pro = products.Where(e => e.price > 50).Select(e=>e with {price = e.price/2}
// ).FirstOrDefault(e=>e.price>50);

// Console.Write( JsonSerializer.Serialize(pro));

// record Product( string Name, int price, string? Tag)
// {
//     public string Tag { get;set;} = Tag?? "no tag";
// }



using System.Text.Json;

var basket = new Basket{ Id=1,Item=["potato","tomato"]};
var basket1 = basket;
basket1.Id = 2;
basket1.Item = ["apple"];

Console.WriteLine($"{basket.Item}");

var box = new BoxClass{ X=1};
var box1 = box;
box1.X = 2;
Console.WriteLine(box.X);

var boxrecord = new BoxRecord(1);
var boxrecord1 = boxrecord;
Console.WriteLine(boxrecord == boxrecord1);


class  BoxClass
{
    public int X {get;set;}
}

record BoxRecord(int X);

struct BoxStruct {public int X{get;set;}}

struct Basket
{
    public int Id {get;set;}
    public List<string> Item {get;set;}
}

class Animal { public string Name { get;set;} = "";}
class Dog : Animal {}

record BaseRecord(int X);
record AdminRecord(int X,String Role):BaseRecord(X);