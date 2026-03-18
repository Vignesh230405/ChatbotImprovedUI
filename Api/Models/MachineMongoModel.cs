using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace Api.Models
{
     [BsonIgnoreExtraElements]
    public class MachineMongoModel
    {
        [BsonId]
        public ObjectId Id { get; set; }

        public string? createdDate { get; set; }

        public string? machineName { get; set; }

        public string? line { get; set; }
        public string? shift { get; set; }   

        public int cycleTime { get; set; }

        public int downTime { get; set; }

        public int scheduledDowntime { get; set; }

        public int totalIdleTime { get; set; }

        public int availableTime { get; set; }

        public int productionTime { get; set; }

        public int parts_percycle { get; set; }

        public bool status { get; set; }
    }
}